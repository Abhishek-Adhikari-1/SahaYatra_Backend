import {
  AuthenticationError,
  AuthenticationProvider,
  AuthenticationRegistry,
} from '@nestjs/authentication';
import {
  Injectable,
  UnauthorizedException,
  type ExecutionContext,
} from '@nestjs/common';
import { AuthService } from '../auth.service.js';
import type { LoginResponseDto } from '../dto/login-response.dto.js';
import { SessionCookiesService } from '../services/session-cookies.service.js';

declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    user: LoginResponseDto['user'];
  }
}

@Injectable()
export class CookieAuthProvider extends AuthenticationProvider {
  constructor(
    private readonly auth: AuthService,
    private readonly cookies: SessionCookiesService,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  async authenticate(context: ExecutionContext) {
    const token = this.cookies.readAccessToken(this.header(context, 'cookie'));
    if (!token) return null;

    try {
      const user = await this.auth.getCurrentUser(token);
      return { user };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw new AuthenticationError('Invalid or expired access token', {
          code: 'invalid_token',
        });
      }
      throw error;
    }
  }
}
