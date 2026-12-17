import type { SchoolUserRole } from '../user-roles.js';

export class UserProfileResponseDto {
  id: string;
  schoolId: string;
  name?: string;
  phone?: string | null;
  email?: string;
  role?: SchoolUserRole;
  createdAt: string;
  updatedAt: string;
}
