import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { parseCookie } from 'cookie';
import type { Response } from 'express';
import type { AppEnv } from '../../../core/config/env.schema.js';
import {
  REFRESH_COOKIE,
  REFRESH_COOKIE_PATH,
  SESSION_COOKIE,
} from '../auth.constants.js';
import type { IssuedSession } from '../auth.service.js';

@Injectable()
export class SessionCookiesService {
  private readonly secure: boolean;

  constructor(config: ConfigService<AppEnv, true>) {
    this.secure = config.get('NODE_ENV', { infer: true }) === 'production';
  }

  readRefreshToken(cookieHeader?: string): string | undefined {
    return parseCookie(cookieHeader ?? '')[REFRESH_COOKIE];
  }

  setSession(
    response: Response,
    { refreshToken, expiresAt }: IssuedSession,
  ): void {
    const maxAge = Math.max(0, expiresAt.getTime() - Date.now());
    this.write(response, refreshToken, maxAge);
  }

  clearSession(response: Response): void {
    this.write(response, '', 0);
  }

  private write(response: Response, token: string, maxAge: number): void {
    const setCookie = (name: string, value: string, path: string) =>
      response.cookie(name, value, {
        path,
        httpOnly: true,
        sameSite: 'lax',
        secure: this.secure,
        maxAge,
      });

    setCookie(REFRESH_COOKIE, token, REFRESH_COOKIE_PATH);
    setCookie(SESSION_COOKIE, token ? '1' : '', '/');
  }
}
