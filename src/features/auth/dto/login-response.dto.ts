import type { SchoolUserRole } from '../../users/user-roles.js';
import type { PLATFORM_ADMIN_ROLE } from '../auth.constants.js';

export class LoginResponseDto {
  accessToken: string;
  expiresIn: number;
  user: {
    id: string;
    name: string;
    email: string;
  } & (
    | { role: SchoolUserRole; schoolId: string }
    | { role: typeof PLATFORM_ADMIN_ROLE }
  );
}
