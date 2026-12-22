import type { AuthenticatedUser } from '@nestjs/authentication';

export type SchoolActor = Extract<AuthenticatedUser, { schoolId: string }>;

export type Permission =
  | 'parents:create'
  | 'parents:read'
  | 'parents:update'
  | 'parents:delete'
  | 'devices:create'
  | 'devices:read'
  | 'devices:update'
  | 'devices:delete'
  | 'buses:create'
  | 'buses:read'
  | 'buses:update'
  | 'buses:delete'
  | 'platform-admins:create'
  | 'schools:create'
  | 'users:create'
  | 'users:read'
  | 'users:update';

const rolePermissions: Record<
  AuthenticatedUser['role'],
  readonly Permission[]
> = {
  platform_admin: ['platform-admins:create', 'schools:create'],
  super_admin: [
    'parents:create',
    'parents:read',
    'parents:update',
    'parents:delete',
    'devices:create',
    'devices:read',
    'devices:update',
    'devices:delete',
    'buses:create',
    'buses:read',
    'buses:update',
    'buses:delete',
    'users:create',
    'users:read',
    'users:update',
  ],
  admin: [
    'parents:create',
    'parents:read',
    'parents:update',
    'parents:delete',
    'devices:create',
    'devices:read',
    'devices:update',
    'devices:delete',
    'buses:create',
    'buses:read',
    'buses:update',
    'buses:delete',
    'users:read',
    'users:update',
  ],
  viewer: ['devices:read', 'buses:read', 'users:read', 'users:update'],
};

export function hasPermission(
  actor: AuthenticatedUser | null,
  permission: Permission,
): boolean {
  return actor !== null && rolePermissions[actor.role].includes(permission);
}
