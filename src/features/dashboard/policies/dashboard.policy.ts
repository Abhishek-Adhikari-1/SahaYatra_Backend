import type { AuthenticatedUser } from '@nestjs/authentication';
import { Policy } from '@nestjs/authorization';
import { hasPermission } from '../../../core/authorization/permissions.js';

@Policy()
export class DashboardPolicy {
  read(actor: AuthenticatedUser | null) {
    return (
      hasPermission(actor, 'dashboard:read') &&
      hasPermission(actor, 'buses:read') &&
      hasPermission(actor, 'devices:read') &&
      hasPermission(actor, 'users:read')
    );
  }
}
