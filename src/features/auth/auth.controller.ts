import {
  CurrentUser,
  Public,
  type AuthenticatedUser,
} from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import {
  Body,
  Controller,
  Get,
  Header,
  Headers,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { Response } from 'express';
import { ChangePasswordDto } from './dto/change-password.dto.js';
import { AuthService } from './auth.service.js';
import { SessionCookiesService } from './services/session-cookies.service.js';
import { LoginDto } from './dto/login.dto.js';
import type { LoginResponseDto } from './dto/login-response.dto.js';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly cookies: SessionCookiesService,
  ) {}

  @Patch('change-password')
  @Can.Anyone()
  @UseGuards(ThrottlerGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async changePassword(
    @CurrentUser() actor: AuthenticatedUser,
    @Body() body: ChangePasswordDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    await this.auth.changePassword(actor, body);
    this.cookies.clearSession(response);
  }

  @Get('me')
  @Can.Anyone()
  @Header('Cache-Control', 'no-store')
  me(@CurrentUser() user: AuthenticatedUser): LoginResponseDto['user'] {
    return user;
  }

  @Public()
  @Post('admin/login')
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @UseGuards(ThrottlerGuard)
  async login(
    @Body() body: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<LoginResponseDto> {
    const issued = await this.auth.login(body);

    this.cookies.setSession(response, issued);

    return issued.session;
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  async refresh(
    @Headers('cookie') cookieHeader: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ): Promise<LoginResponseDto> {
    try {
      const issued = await this.auth.refresh(
        this.cookies.readRefreshToken(cookieHeader),
      );

      this.cookies.setSession(response, issued);

      return issued.session;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        this.cookies.clearSession(response);
      }
      throw error;
    }
  }

  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(
    @Headers('cookie') cookieHeader: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    await this.auth.logout(this.cookies.readRefreshToken(cookieHeader));

    this.cookies.clearSession(response);
  }
}
