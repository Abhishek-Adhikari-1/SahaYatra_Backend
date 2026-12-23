import { randomUUID } from 'node:crypto';
import type { ChangePasswordDto } from './dto/change-password.dto.js';
import {
  Injectable,
  BadRequestException,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { hash, verify } from 'argon2';
import type { ClientSession } from 'mongoose';
import { SCHOOL_USER_ROLES } from '../users/user-roles.js';
import {
  PLATFORM_SESSION_TTL_SECONDS,
  SCHOOL_SESSION_TTL_SECONDS,
} from './auth.constants.js';
import type { LoginDto } from './dto/login.dto.js';
import type { LoginResponseDto } from './dto/login-response.dto.js';
import { toLoginResponseDto, toLoginUserDto } from './mappers/auth.mapper.js';
import {
  AuthRepository,
  type LoginAccount,
} from './repository/auth.repository.js';
import { RefreshTokensRepository } from './repository/refresh-tokens.repository.js';
import { TokenService } from './services/token.service.js';

const INVALID_SESSION = 'Your session has expired, please log in again';

export type IssuedSession = {
  session: LoginResponseDto;
  accessToken: string;
  refreshToken: string;
  expiresAt: Date;
};

function isValidAccount(account: LoginAccount | null): account is LoginAccount {
  return (
    account !== null &&
    (account.kind === 'platform' ||
      (account.record.status !== 'inactive' &&
        !!account.record.schoolId &&
        SCHOOL_USER_ROLES.includes(account.record.role)))
  );
}

@Injectable()
export class AuthService {
  private readonly dummyHash = hash(randomUUID());

  constructor(
    private readonly accounts: AuthRepository,
    private readonly refreshTokens: RefreshTokensRepository,
    private readonly tokens: TokenService,
  ) {}

  async changePassword(
    actor: LoginResponseDto['user'],
    { currentPassword, newPassword }: ChangePasswordDto,
  ): Promise<void> {
    if (!('schoolId' in actor))
      throw new ForbiddenException('School accounts only');
    const account = await this.accounts.findByEmail(actor.email);
    const valid = await verify(
      account?.record.passwordHash ?? (await this.dummyHash),
      currentPassword,
    );
    if (
      !valid ||
      !isValidAccount(account) ||
      account.kind !== 'school' ||
      account.record._id.toHexString() !== actor.id
    ) {
      throw new ForbiddenException('Current password is incorrect');
    }
    if (currentPassword === newPassword)
      throw new BadRequestException('Choose a different password');
    const changed = await this.accounts.changePassword(
      actor.id,
      actor.schoolId,
      account.record.passwordHash,
      await hash(newPassword),
    );
    if (!changed) throw new UnauthorizedException(INVALID_SESSION);
  }

  async login({ email, password }: LoginDto): Promise<IssuedSession> {
    const account = await this.accounts.findByEmail(email);
    const valid = await verify(
      account?.record.passwordHash ?? (await this.dummyHash),
      password,
    );
    if (!valid || !isValidAccount(account)) {
      throw new UnauthorizedException('Email or password is incorrect');
    }

    const ttl =
      account.kind === 'platform'
        ? PLATFORM_SESSION_TTL_SECONDS
        : SCHOOL_SESSION_TTL_SECONDS;
    return this.issueSession(
      account,
      randomUUID(),
      new Date(Date.now() + ttl * 1000),
    );
  }

  async getCurrentUser(token: string): Promise<LoginResponseDto['user']> {
    const claims = await this.tokens.verifyAccessToken(token);
    const account = await this.accounts.findByIdentity({
      userId: claims.sub,
      role: claims.role,
      schoolId: 'schoolId' in claims ? claims.schoolId : undefined,
    });
    if (
      !isValidAccount(account) ||
      (account.kind === 'school' &&
        (claims.sessionVersion ?? 0) !== (account.record.sessionVersion ?? 0))
    ) {
      throw new UnauthorizedException('Invalid or expired access token');
    }

    return toLoginUserDto(account);
  }

  async refresh(token?: string): Promise<IssuedSession> {
    if (!token) throw new UnauthorizedException(INVALID_SESSION);
    const tokenHash = this.tokens.hashRefreshToken(token);
    const result = await this.refreshTokens.transaction(async (session) => {
      const claimed = await this.refreshTokens.claim(tokenHash, session);
      if (!claimed) {
        // A replay of a spent token invalidates its successors too.
        await this.refreshTokens.revokeByHash(tokenHash, session);
        return null;
      }

      const account = await this.accounts.findByIdentity(claimed, session);
      if (
        !isValidAccount(account) ||
        (account.kind === 'school' &&
          (claimed.sessionVersion ?? 0) !==
            (account.record.sessionVersion ?? 0))
      ) {
        await this.refreshTokens.revokeFamily(claimed.familyId, session);
        return null;
      }

      return this.issueSession(
        account,
        claimed.familyId,
        claimed.expiresAt,
        session,
      );
    });

    // Throw only after commit so a rejected refresh preserves the revocation.
    if (!result) throw new UnauthorizedException(INVALID_SESSION);

    return result;
  }

  async logout(token?: string): Promise<void> {
    if (!token) return;

    const tokenHash = this.tokens.hashRefreshToken(token);

    await this.refreshTokens.transaction((session) =>
      this.refreshTokens.revokeByHash(tokenHash, session),
    );
  }

  private async issueSession(
    account: LoginAccount,
    familyId: string,
    expiresAt: Date,
    session?: ClientSession,
  ): Promise<IssuedSession> {
    const user = toLoginUserDto(account);

    const refreshToken = this.tokens.createRefreshToken();
    const sessionVersion =
      account.kind === 'school' ? (account.record.sessionVersion ?? 0) : 0;
    const accessToken = await this.tokens.createAccessToken(
      user,
      familyId,
      sessionVersion,
    );

    await this.refreshTokens.create(
      {
        userId: account.record._id,
        schoolId:
          account.kind === 'school' ? account.record.schoolId : undefined,
        role: user.role,
        sessionVersion,
        familyId,
        tokenHash: this.tokens.hashRefreshToken(refreshToken),
        expiresAt,
      },
      session,
    );

    return {
      session: toLoginResponseDto(user),
      accessToken,
      refreshToken,
      expiresAt,
    };
  }
}
