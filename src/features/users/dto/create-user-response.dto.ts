import type { SchoolMemberRole, SchoolUserRole } from '../user-roles.js';

import type { UserStatus } from '../user-roles.js';
export class CreateUserResponseDto<
  Role extends SchoolUserRole = SchoolMemberRole,
> {
  id: string;
  schoolId: string;
  status: UserStatus;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
}
