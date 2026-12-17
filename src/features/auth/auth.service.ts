import { randomUUID } from 'node:crypto';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { hash, verify } from 'argon2';
import { SCHOOL_USER_ROLES } from '../users/user-roles.js';
import { ACCESS_TOKEN_TTL_SECONDS } from './auth.constants.js';
import type { LoginDto } from './dto/login.dto.js';
import type { LoginResponseDto } from './dto/login-response.dto.js';
import { toLoginUserDto } from './mappers/auth.mapper.js';
import { AuthRepository } from './repository/auth.repository.js';

@Injectable()
export class AuthService {
  private readonly dummyHash = hash(randomUUID());

  constructor(
    private readonly accounts: AuthRepository,
    private readonly jwt: JwtService,
  ) {}

  async login({ email, password }: LoginDto): Promise<LoginResponseDto> {
    const account = await this.accounts.findByEmail(email);

    const valid = await verify(
      account?.record.passwordHash ?? (await this.dummyHash),
      password,
    );

    if (
      !account ||
      !valid ||
      (account.kind === 'school' &&
        (!account.record.schoolId ||
          !SCHOOL_USER_ROLES.includes(account.record.role)))
    ) {
      throw new UnauthorizedException('Email or password is incorrect');
    }

    const user = toLoginUserDto(account);

    const accessToken = await this.jwt.signAsync({
      sub: user.id,
      role: user.role,
      ...('schoolId' in user ? { schoolId: user.schoolId } : {}),
    });

    return { accessToken, expiresIn: ACCESS_TOKEN_TTL_SECONDS, user };
  }
}
