import type { AuthenticatedUser } from '@nestjs/authentication';

export type SchoolActor = Extract<AuthenticatedUser, { schoolId: string }>;

export type Permission =
  'platform-admins:create' | 'schools:create' | 'users:create';

const rolePermissions: Record<
  AuthenticatedUser['role'],
  readonly Permission[]
> = {
  platform_admin: ['platform-admins:create', 'schools:create'],
  super_admin: ['users:create'],
  admin: [],
  viewer: [],
};

export function hasPermission(
  actor: AuthenticatedUser | null,
  permission: Permission,
): boolean {
  return actor !== null && rolePermissions[actor.role].includes(permission);
}
