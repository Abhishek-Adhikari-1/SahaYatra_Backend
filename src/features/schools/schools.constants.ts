export const SCHOOL_TIMEZONE = 'Asia/Kathmandu';
export const SCHOOL_COLLECTION = 'schools';

export const SCHOOL_PLANS = ['school_owned', 'managed', 'advanced'] as const;

export type SchoolPlan = (typeof SCHOOL_PLANS)[number];

export const DEFAULT_SCHOOL_PLAN = 'school_owned';

export const DEFAULT_SCHOOL_GEOFENCE_RADIUS_M = 300;
