import { IsIn } from 'class-validator';
import { ListDto, OptionalField } from '../../../core/dto/list.dto.js';
import { SCHOOL_USER_ROLES, type SchoolUserRole } from '../user-roles.js';

export class ListUsersDto extends ListDto {
  @OptionalField()
  @IsIn(SCHOOL_USER_ROLES)
  role?: SchoolUserRole;
}
