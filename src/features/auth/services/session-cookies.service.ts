import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { parseCookie } from 'cookie';
import type { Response } from 'express';
import type { AppEnv } from '../../../core/config/env.schema.js';
import {
  ACCESS_COOKIE,
  ACCESS_COOKIE_PATH,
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

  readAccessToken(cookieHeader?: string): string | undefined {
    return parseCookie(cookieHeader ?? '')[ACCESS_COOKIE];
  }

  readRefreshToken(cookieHeader?: string): string | undefined {
    return parseCookie(cookieHeader ?? '')[REFRESH_COOKIE];
  }

  setSession(response: Response, issued: IssuedSession): void {
    this.write(response, issued);
  }

  clearSession(response: Response): void {
    this.write(response);
  }

  private write(response: Response, issued?: IssuedSession): void {
    const sessionAge = issued
      ? Math.max(0, issued.expiresAt.getTime() - Date.now())
      : 0;
    const accessAge = Math.min(
      (issued?.session.expiresIn ?? 0) * 1000,
      sessionAge,
    );

    const setCookie = (
      name: string,
      value: string,
      path: string,
      maxAge: number,
    ) =>
      response.cookie(name, value, {
        path,
        httpOnly: true,
        sameSite: 'lax',
        secure: this.secure,
        maxAge,
      });

    setCookie(
      ACCESS_COOKIE,
      issued?.accessToken ?? '',
      ACCESS_COOKIE_PATH,
      accessAge,
    );
    setCookie(
      REFRESH_COOKIE,
      issued?.refreshToken ?? '',
      REFRESH_COOKIE_PATH,
      sessionAge,
    );
    setCookie(SESSION_COOKIE, issued ? '1' : '', '/', sessionAge);
  }
}
