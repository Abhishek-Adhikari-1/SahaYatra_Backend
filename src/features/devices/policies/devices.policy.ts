import { definePolicy } from '../../../core/authorization/field-policy.js';
import type { AuthenticatedUser } from '@nestjs/authentication';
import { Policy } from '@nestjs/authorization';
import { hasPermission } from '../../../core/authorization/permissions.js';

@Policy()
export class DevicesPolicy {
  create(actor: AuthenticatedUser | null) {
    return hasPermission(actor, 'devices:create');
  }
  read(actor: AuthenticatedUser | null) {
    return hasPermission(actor, 'devices:read');
  }
  update(actor: AuthenticatedUser | null) {
    return hasPermission(actor, 'devices:update');
  }
  delete(actor: AuthenticatedUser | null) {
    return hasPermission(actor, 'devices:delete');
  }
}

export const deviceFields = definePolicy([], {
  simNumber: {
    read: ['super_admin', 'admin'],
    write: ['super_admin', 'admin'],
  },
});
