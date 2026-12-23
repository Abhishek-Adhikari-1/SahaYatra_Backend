import type { AuthenticatedUser } from '@nestjs/authentication';
import { Policy } from '@nestjs/authorization';
import { hasPermission } from '../../../core/authorization/permissions.js';

@Policy()
export class DriversPolicy {
  create(actor: AuthenticatedUser | null) {
    return hasPermission(actor, 'drivers:create');
  }
  read(actor: AuthenticatedUser | null) {
    return hasPermission(actor, 'drivers:read');
  }
  update(actor: AuthenticatedUser | null) {
    return hasPermission(actor, 'drivers:update');
  }
  delete(actor: AuthenticatedUser | null) {
    return hasPermission(actor, 'drivers:delete');
  }
}
