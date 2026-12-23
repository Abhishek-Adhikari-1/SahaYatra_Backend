import type { AuthenticatedUser } from '@nestjs/authentication';
import { Policy } from '@nestjs/authorization';
import {
  definePolicy,
  type FieldRule,
} from '../../../core/authorization/field-policy.js';
import { hasPermission } from '../../../core/authorization/permissions.js';
import type { User } from '../entities/users.entity.js';
import type { CreateUserDto } from '../dto/create-user.dto.js';
import type { UpdateUserDto } from '../dto/update-user.dto.js';
import { SCHOOL_MEMBER_ROLES, SCHOOL_USER_ROLES } from '../user-roles.js';

const admins = ['super_admin', 'admin'] as const;
const adminsOrSelf = [...admins, 'self'] as const;

export const userFields = definePolicy(SCHOOL_USER_ROLES, {
  name: { read: SCHOOL_USER_ROLES, write: adminsOrSelf },
  phone: { read: adminsOrSelf, write: adminsOrSelf },
  email: { read: adminsOrSelf, write: admins },
  role: { read: SCHOOL_USER_ROLES, write: ['super_admin'] },
} satisfies Record<keyof UpdateUserDto, FieldRule>);

@Policy()
export class UsersPolicy {
  read(actor: AuthenticatedUser | null) {
    return hasPermission(actor, 'users:read');
  }

  update(actor: AuthenticatedUser | null) {
    return hasPermission(actor, 'users:update');
  }

  updateProfile(
    actor: AuthenticatedUser,
    target: Pick<User, '_id' | 'schoolId' | 'role'>,
  ) {
    if (
      !this.update(actor) ||
      !('schoolId' in actor) ||
      actor.schoolId !== target.schoolId.toHexString()
    )
      return false;

    if (actor.id === target._id.toHexString())
      return actor.role === target.role;
    if (actor.role === 'super_admin') {
      return target.role === 'admin' || target.role === 'viewer';
    }
    return actor.role === 'admin' && target.role === 'viewer';
  }

  manage(actor: AuthenticatedUser | null) {
    return hasPermission(actor, 'users:manage');
  }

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
