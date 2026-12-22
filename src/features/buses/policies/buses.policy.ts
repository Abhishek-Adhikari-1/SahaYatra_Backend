import type { AuthenticatedUser } from '@nestjs/authentication';
import { Policy } from '@nestjs/authorization';
import { hasPermission } from '../../../core/authorization/permissions.js';

@Policy()
export class BusesPolicy {
  create(actor: AuthenticatedUser | null) {
    return hasPermission(actor, 'buses:create');
  }
  read(actor: AuthenticatedUser | null) {
    return hasPermission(actor, 'buses:read');
  }
  update(actor: AuthenticatedUser | null) {
    return hasPermission(actor, 'buses:update');
  }
  delete(actor: AuthenticatedUser | null) {
    return hasPermission(actor, 'buses:delete');
  }
}
