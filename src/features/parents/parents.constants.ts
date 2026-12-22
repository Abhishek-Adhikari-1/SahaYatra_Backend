export const PARENT_RELATIONS = [
  'father',
  'mother',
  'guardian',
  'other',
] as const;
export type ParentRelation = (typeof PARENT_RELATIONS)[number];
export const LANGUAGES = ['en', 'ne'] as const;
export type Language = (typeof LANGUAGES)[number];
