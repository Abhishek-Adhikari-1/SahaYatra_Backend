import type { AuthenticatedUser } from '@nestjs/authentication';
import { Policy } from '@nestjs/authorization';
import { hasPermission } from '../../../core/authorization/permissions.js';
import type { CreateUserDto } from '../dto/create-user.dto.js';
import { SCHOOL_MEMBER_ROLES } from '../user-roles.js';

@Policy()
export class UsersPolicy {
  create(actor: AuthenticatedUser | null) {
    return hasPermission(actor, 'users:create');
  }

  createInSchool(
    actor: AuthenticatedUser,
    { schoolId, role }: Pick<CreateUserDto, 'schoolId' | 'role'>,
  ) {
    return (
      this.create(actor) &&
      'schoolId' in actor &&
      (schoolId === undefined || schoolId.toLowerCase() === actor.schoolId) &&
      SCHOOL_MEMBER_ROLES.includes(role)
    );
  }
}
