import { z } from 'zod';

export const userParamsSchema = z.object({
  id: z
    .string()
    .regex(/^[1-9]\d*$/, 'Expected a positive integer user ID')
    .transform(Number)
    .pipe(z.int().positive()),
});

export const createUserSchema = z.strictObject({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  gender: z.enum(['male', 'female']).optional(),
});

export const updateUserSchema = createUserSchema
  .partial()
  .refine((body) => Object.keys(body).length > 0, 'Provide at least one field');

export type UserParams = z.output<typeof userParamsSchema>;
export type CreateUser = z.output<typeof createUserSchema>;
export type UpdateUser = z.output<typeof updateUserSchema>;
