import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerModule } from '@nestjs/throttler';
import type { AppEnv } from '../../core/config/env.schema.js';
import { PlatformAdminsModule } from '../platform_admins/platform_admins.module.js';
import { UsersModule } from '../users/users.module.js';
import {
  ACCESS_TOKEN_ALGORITHM,
  ACCESS_TOKEN_TTL_SECONDS,
} from './auth.constants.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { CookieAuthProvider } from './providers/cookie-auth.provider.js';
import { AuthRepository } from './repository/auth.repository.js';
import {
  REFRESH_TOKEN_MODEL,
  refreshTokenSchema,
} from './entities/refresh-token.entity.js';
import { RefreshTokensRepository } from './repository/refresh-tokens.repository.js';
import { SessionCookiesService } from './services/session-cookies.service.js';
import { TokenService } from './services/token.service.js';

@Module({
  imports: [
    UsersModule,
    PlatformAdminsModule,
    MongooseModule.forFeature([
      {
        name: REFRESH_TOKEN_MODEL,
        schema: refreshTokenSchema,
        waitForModelInit: true,
      },
    ]),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 10 }]),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<AppEnv, true>) => ({
        secret: config.get('PLATFORM_JWT_SECRET', { infer: true }),
        signOptions: {
          algorithm: ACCESS_TOKEN_ALGORITHM,
          expiresIn: ACCESS_TOKEN_TTL_SECONDS,
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthRepository,
    RefreshTokensRepository,
    SessionCookiesService,
    TokenService,
    AuthService,
    CookieAuthProvider,
  ],
  exports: [TokenService],
})
export class AuthModule {}
