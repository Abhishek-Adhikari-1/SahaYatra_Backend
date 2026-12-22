import type { AuthenticatedUser } from '@nestjs/authentication';
import { Policy } from '@nestjs/authorization';
import { hasPermission } from '../../../core/authorization/permissions.js';

@Policy()
export class StudentsPolicy {
  create(actor: AuthenticatedUser | null) {
    return hasPermission(actor, 'students:create');
  }
  read(actor: AuthenticatedUser | null) {
    return hasPermission(actor, 'students:read');
  }
  update(actor: AuthenticatedUser | null) {
    return hasPermission(actor, 'students:update');
  }
  delete(actor: AuthenticatedUser | null) {
    return hasPermission(actor, 'students:delete');
  }
}
