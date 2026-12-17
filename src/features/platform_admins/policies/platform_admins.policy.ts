import type { AuthenticatedUser } from '@nestjs/authentication';
import { Policy } from '@nestjs/authorization';
import { hasPermission } from '../../../core/authorization/permissions.js';

@Policy()
export class PlatformAdminsPolicy {
  create(actor: AuthenticatedUser | null) {
    return hasPermission(actor, 'platform-admins:create');
  }
}
