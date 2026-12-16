import { IsIn, IsMongoId } from 'class-validator';
import { SCHOOL_MEMBER_ROLES, type SchoolMemberRole } from '../user-roles.js';
import { SchoolUserCredentialsDto } from './school-user-credentials.dto.js';

export class CreateUserDto extends SchoolUserCredentialsDto {
  @IsMongoId()
  schoolId: string;

  @IsIn(SCHOOL_MEMBER_ROLES)
  role: SchoolMemberRole;
}
