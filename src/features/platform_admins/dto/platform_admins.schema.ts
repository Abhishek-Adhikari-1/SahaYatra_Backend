import { z } from 'zod';

const namePart = /^\p{L}[\p{L}\p{M}]*(?:['-]\p{L}[\p{L}\p{M}]*)*\.?$/u;

export const createPlatformAdminSchema = z.strictObject({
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
    .pipe(z.string().min(2).max(100))
    .refine(
      (value) => value.split(' ').every((part) => namePart.test(part)),
      'Name must contain letters and may include spaces, apostrophes, hyphens, or initials',
    ),

  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),

  password: z
    .string()
    .min(10)
    .max(200)
    .refine((value) => /\S/u.test(value), 'Password cannot be blank'),
});

export const createPlatformAdminResponseSchema = z.strictObject({
  id: z.string(),
  name: z.string(),
  email: z.email(),
  createdAt: z.iso.datetime(),
});

export type CreatePlatformAdminDto = z.output<typeof createPlatformAdminSchema>;
export type CreatePlatformAdminResponseDto = z.output<
  typeof createPlatformAdminResponseSchema
>;
