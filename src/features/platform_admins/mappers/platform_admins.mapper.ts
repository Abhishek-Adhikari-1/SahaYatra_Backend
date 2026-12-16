import type { CreatePlatformAdminResponseDto } from '../dto/create-platform-admin-response.dto.js';
import type { PlatformAdminRecord } from '../entities/platform_admin.entity.js';

export function toCreatePlatformAdminResponseDto(
  admin: PlatformAdminRecord,
): CreatePlatformAdminResponseDto {
  return {
    id: admin._id.toHexString(),
    name: admin.name,
    email: admin.email,
    createdAt: admin.createdAt.toISOString(),
  };
}
