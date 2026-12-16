import type { CreateUserResponseDto } from '../../users/dto/create-user-response.dto.js';
import type { SCHOOL_SUPER_ADMIN_ROLE } from '../../users/user-roles.js';
import type { SchoolResponseDto } from './school-response.dto.js';

export class CreateSchoolResponseDto {
  school: SchoolResponseDto;
  admins: CreateUserResponseDto<typeof SCHOOL_SUPER_ADMIN_ROLE>[];
}
