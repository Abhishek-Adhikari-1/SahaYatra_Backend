import { createHmac, randomBytes, randomUUID } from 'node:crypto';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JsonWebTokenError, JwtService } from '@nestjs/jwt';
import { isMongoId, isUUID } from 'class-validator';
import type { AppEnv } from '../../../core/config/env.schema.js';
import {
  SCHOOL_USER_ROLES,
  type SchoolUserRole,
} from '../../users/user-roles.js';
import {
  ACCESS_TOKEN_ALGORITHM,
  PLATFORM_ADMIN_ROLE,
} from '../auth.constants.js';
import type { LoginResponseDto } from '../dto/login-response.dto.js';

export type AccessTokenClaims = {
  sub: string;
  sessionVersion?: number;
  jti: string;
  iat: number;
  exp: number;
} & (
  | { role: SchoolUserRole; schoolId: string }
  | { role: typeof PLATFORM_ADMIN_ROLE; fam: string }
);

function hasValidClaims(
  payload: Record<string, unknown>,
): payload is AccessTokenClaims {
  const { sub, jti, iat, exp, role, schoolId, fam } = payload;
  if (
    typeof sub !== 'string' ||
    !isMongoId(sub) ||
    typeof jti !== 'string' ||
    !isUUID(jti, '4') ||
    !Number.isInteger(iat) ||
    !Number.isInteger(exp)
  ) {
    return false;
  }

  if (
    payload.sessionVersion !== undefined &&
    !Number.isSafeInteger(payload.sessionVersion)
  )
    return false;
  if (role === PLATFORM_ADMIN_ROLE) {
    return (
      schoolId === undefined && typeof fam === 'string' && isUUID(fam, '4')
    );
  }
  return (
    fam === undefined &&
    SCHOOL_USER_ROLES.some((value) => value === role) &&
    typeof schoolId === 'string' &&
    isMongoId(schoolId)
  );
}

@Injectable()
export class TokenService {
  private readonly refreshSecret: string;

  constructor(
    private readonly jwt: JwtService,
    config: ConfigService<AppEnv, true>,
  ) {
    this.refreshSecret = config.get('JWT_REFRESH_SECRET', { infer: true });
  }

  createAccessToken(
    user: LoginResponseDto['user'],
    familyId: string,
    sessionVersion = 0,
  ): Promise<string> {
    return this.jwt.signAsync({
      sub: user.id,
      sessionVersion,
      role: user.role,
      jti: randomUUID(),
      ...('schoolId' in user ? { schoolId: user.schoolId } : { fam: familyId }),
    });
  }

  async verifyAccessToken(token: string): Promise<AccessTokenClaims> {
    try {
      const payload = await this.jwt.verifyAsync<Record<string, unknown>>(
        token,
        {
          algorithms: [ACCESS_TOKEN_ALGORITHM],
        },
      );
      if (hasValidClaims(payload)) return payload;
    } catch (error) {
      if (!(error instanceof JsonWebTokenError)) throw error;
    }
    throw new UnauthorizedException('Invalid or expired access token');
  }

  createRefreshToken(): string {
    return randomBytes(32).toString('base64url');
  }

  hashRefreshToken(token: string): string {
    return createHmac('sha256', this.refreshSecret).update(token).digest('hex');
  }
}
