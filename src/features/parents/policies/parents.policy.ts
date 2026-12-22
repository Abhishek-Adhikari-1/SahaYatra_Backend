import type { AuthenticatedUser } from '@nestjs/authentication';
import { Policy } from '@nestjs/authorization';
import { hasPermission } from '../../../core/authorization/permissions.js';

@Policy()
export class ParentsPolicy {
  create(actor: AuthenticatedUser | null) {
    return hasPermission(actor, 'parents:create');
  }
  read(actor: AuthenticatedUser | null) {
    return hasPermission(actor, 'parents:read');
  }
  update(actor: AuthenticatedUser | null) {
    return hasPermission(actor, 'parents:update');
  }
  delete(actor: AuthenticatedUser | null) {
    return hasPermission(actor, 'parents:delete');
  }
}
