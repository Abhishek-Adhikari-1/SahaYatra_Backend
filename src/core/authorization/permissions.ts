import type { AuthenticatedUser } from '@nestjs/authentication';

export type SchoolActor = Extract<AuthenticatedUser, { schoolId: string }>;

export type Permission =
  | 'dashboard:read'
  | 'drivers:create'
  | 'drivers:read'
  | 'drivers:update'
  | 'drivers:delete'
  | 'students:create'
  | 'students:read'
  | 'students:update'
  | 'students:delete'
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
  | 'schools:read'
  | 'schools:update'
  | 'schools:create'
  | 'users:manage'
  | 'users:create'
  | 'users:read'
  | 'users:update';

const schoolManagement = [
  'dashboard:read',
  'schools:read',
  'drivers:create',
  'drivers:read',
  'drivers:update',
  'drivers:delete',
  'students:create',
  'students:read',
  'students:update',
  'students:delete',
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
] as const satisfies readonly Permission[];

const rolePermissions: Record<
  AuthenticatedUser['role'],
  readonly Permission[]
> = {
  platform_admin: ['platform-admins:create', 'schools:create'],
  super_admin: [
    ...schoolManagement,
    'schools:update',
    'users:manage',
    'users:create',
    'users:read',
    'users:update',
  ],
  admin: [...schoolManagement, 'users:read', 'users:update'],
  viewer: [
    'dashboard:read',
    'schools:read',
    'devices:read',
    'buses:read',
    'users:read',
    'users:update',
  ],
};

export function hasPermission(
  actor: AuthenticatedUser | null,
  permission: Permission,
): boolean {
  return actor !== null && rolePermissions[actor.role].includes(permission);
}
