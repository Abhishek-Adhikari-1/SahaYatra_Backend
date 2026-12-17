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

declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    user: LoginResponseDto['user'];
  }
}

@Injectable()
export class BearerAuthProvider extends AuthenticationProvider {
  constructor(
    private readonly auth: AuthService,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  challenge() {
    return 'Bearer';
  }

  async authenticate(context: ExecutionContext) {
    const header = this.header(context, 'authorization');
    if (!header) return null;

    const match = /^Bearer +([^\s,]+)$/i.exec(header);
    if (!match) throw this.invalidToken();

    try {
      const user = await this.auth.getCurrentUser(match[1]);
      return { user };
    } catch (error) {
      if (error instanceof UnauthorizedException) throw this.invalidToken();
      throw error;
    }
  }

  private invalidToken() {
    return new AuthenticationError('Invalid or expired access token', {
      code: 'invalid_token',
      challenge: 'Bearer error="invalid_token"',
    });
  }
}
