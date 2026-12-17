import type { SchoolMemberRole, SchoolUserRole } from '../user-roles.js';

export class CreateUserResponseDto<
  Role extends SchoolUserRole = SchoolMemberRole,
> {
  id: string;
  schoolId: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
}
