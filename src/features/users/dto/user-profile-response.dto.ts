import type { SchoolUserRole } from '../user-roles.js';

import type { UserStatus } from '../user-roles.js';
export class UserProfileResponseDto {
  id: string;
  schoolId: string;
  status: UserStatus;
  name?: string;
  phone?: string | null;
  email?: string;
  role?: SchoolUserRole;
  createdAt: string;
  updatedAt: string;
}
