import type { SchoolActor } from '../../../core/authorization/permissions.js';
import type { CreateUserResponseDto } from '../dto/create-user-response.dto.js';
import type { UserProfileResponseDto } from '../dto/user-profile-response.dto.js';
import type { User } from '../entities/users.entity.js';
import { userFields } from '../policies/users.policy.js';
import type { SchoolUserRole } from '../user-roles.js';

function userMetadata(user: User) {
  return {
    id: user._id.toHexString(),
    schoolId: user.schoolId.toHexString(),
    status: user.status ?? 'active',
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

export function toCreateUserResponseDto<Role extends SchoolUserRole>(
  user: User,
  role: Role,
): CreateUserResponseDto<Role> {
  return {
    ...userMetadata(user),
    name: user.name,
    email: user.email,
    ...(user.phone !== undefined && { phone: user.phone }),
    role,
  };
}

export function toUserProfileResponseDto(
  actor: SchoolActor,
  user: User,
): UserProfileResponseDto {
  const metadata = userMetadata(user);
  return {
    ...metadata,
    ...userFields.readable(actor, metadata.id, {
      name: user.name,
      email: user.email,
      phone: user.phone ?? null,
      role: user.role,
    }),
  };
}
