import type { AuthenticatedUser } from '@nestjs/authentication';
import { Policy } from '@nestjs/authorization';
import { hasPermission } from '../../../core/authorization/permissions.js';

@Policy()
export class SchoolsPolicy {
  create(actor: AuthenticatedUser | null) {
    return hasPermission(actor, 'schools:create');
  }

  read(actor: AuthenticatedUser | null) {
    return hasPermission(actor, 'schools:read');
  }
  update(actor: AuthenticatedUser | null) {
    return hasPermission(actor, 'schools:update');
  }
}
