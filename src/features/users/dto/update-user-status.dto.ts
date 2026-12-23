import { IsIn } from 'class-validator';
import { USER_STATUSES, type UserStatus } from '../user-roles.js';

export class UpdateUserStatusDto {
  @IsIn(USER_STATUSES)
  status: UserStatus;
}
