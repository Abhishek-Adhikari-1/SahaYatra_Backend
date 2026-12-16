import type { CreateUserResponseDto } from '../dto/create-user-response.dto.js';
import type { User } from '../entities/users.entity.js';
import type { SchoolUserRole } from '../user-roles.js';

export function toCreateUserResponseDto<Role extends SchoolUserRole>(
  user: User,
  role: Role,
): CreateUserResponseDto<Role> {
  return {
    id: user._id.toHexString(),
    schoolId: user.schoolId.toHexString(),
    name: user.name,
    email: user.email,
    role,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}
