export const SCHOOL_SUPER_ADMIN_ROLE = 'super_admin';
export const SCHOOL_MEMBER_ROLES = ['admin', 'viewer'] as const;

export const SCHOOL_USER_ROLES = [
  SCHOOL_SUPER_ADMIN_ROLE,
  ...SCHOOL_MEMBER_ROLES,
] as const;

export type SchoolUserRole = (typeof SCHOOL_USER_ROLES)[number];

export type SchoolMemberRole = (typeof SCHOOL_MEMBER_ROLES)[number];

export const USER_STATUSES = ['active', 'inactive'] as const;
export type UserStatus = (typeof USER_STATUSES)[number];
