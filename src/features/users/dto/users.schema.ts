import { z } from 'zod';
import { SCHOOL_MEMBER_ROLES } from '../user-roles.js';

const namePart = /^\p{L}[\p{L}\p{M}]*(?:['-]\p{L}[\p{L}\p{M}]*)*\.?$/u;

export const schoolUserCredentialsSchema = z.strictObject({
  name: z
    .string()
    .transform((value) =>
      value
        .normalize('NFC')
        .trim()
        .replace(/\p{Zs}+/gu, ' ')
        .toLowerCase()
        .replace(/(^|[ '-])\p{L}/gu, (start) => start.toUpperCase()),
    )
    .pipe(z.string().min(2).max(80))
    .refine(
      (value) => value.split(' ').every((part) => namePart.test(part)),
      'Name must contain letters and may include spaces, apostrophes, hyphens, or initials',
    ),
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  password: z
    .string()
    .min(8)
    .max(200)
    .refine((value) => /\S/u.test(value), 'Password cannot be blank'),
});

export const createUserSchema = schoolUserCredentialsSchema.extend({
  schoolId: z.string().regex(/^[a-f\d]{24}$/i, 'Expected a school ID'),
  role: z.enum(SCHOOL_MEMBER_ROLES),
});

export const createUserResponseSchema = z.strictObject({
  id: z.string(),
  schoolId: z.string(),
  name: z.string(),
  email: z.email(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  role: z.enum(SCHOOL_MEMBER_ROLES),
});

export type CreateUserDto = z.output<typeof createUserSchema>;
export type CreateUserResponseDto = z.output<typeof createUserResponseSchema>;
