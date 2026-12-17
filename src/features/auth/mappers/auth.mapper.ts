import type { LoginResponseDto } from '../dto/login-response.dto.js';
import type { LoginAccount } from '../repository/auth.repository.js';
import {
  ACCESS_TOKEN_TTL_SECONDS,
  PLATFORM_ADMIN_ROLE,
} from '../auth.constants.js';

export function toLoginUserDto(
  account: LoginAccount,
): LoginResponseDto['user'] {
  const profile = {
    id: account.record._id.toHexString(),
    name: account.record.name,
    email: account.record.email,
  };

  if (account.kind === 'platform') {
    return { ...profile, role: PLATFORM_ADMIN_ROLE };
  }

  return {
    ...profile,
    role: account.record.role,
    schoolId: account.record.schoolId.toHexString(),
  };
}

export function toLoginResponseDto(
  user: LoginResponseDto['user'],
  accessToken: string,
): LoginResponseDto {
  return { accessToken, expiresIn: ACCESS_TOKEN_TTL_SECONDS, user };
}
