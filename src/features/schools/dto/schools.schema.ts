import { z } from 'zod';
import {
  createUserResponseSchema,
  schoolUserCredentialsSchema,
} from '../../users/dto/users.schema.js';
import { SCHOOL_SUPER_ADMIN_ROLE } from '../../users/user-roles.js';
import {
  DEFAULT_SCHOOL_PLAN,
  SCHOOL_PLANS,
  SCHOOL_TIMEZONE,
} from '../schools.constants.js';

const namePart = /^\p{L}[\p{L}\p{M}]*(?:['-]\p{L}[\p{L}\p{M}]*)*\.?$/u;

const coordinateInput = z
  .union([
    z.number(),
    z
      .string()
      .trim()
      .regex(/^[+-]?(?:\d+\.?\d*|\.\d+)$/),
  ])
  .pipe(z.coerce.number());

const locationSchema = z.strictObject({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

export const createSchoolSchema = z.strictObject({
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
    .pipe(z.string().min(2).max(120))
    .refine(
      (value) => value.split(' ').every((part) => namePart.test(part)),
      'Name must contain letters and may include spaces, apostrophes, hyphens, or initials',
    ),

  address: z.string().trim().max(300).default(''),

  phone: z
    .string()
    .trim()
    .regex(/^\+[1-9]\d{7,14}$/, 'Use E.164 phone format, e.g. +9779812345678')
    .optional(),

  timezone: z.literal(SCHOOL_TIMEZONE).default(SCHOOL_TIMEZONE),

  location: z
    .strictObject({ lat: coordinateInput, lng: coordinateInput })
    .pipe(locationSchema),

  plan: z.enum(SCHOOL_PLANS).default(DEFAULT_SCHOOL_PLAN),

  admin: schoolUserCredentialsSchema,
});

export const createSchoolResponseSchema = z.strictObject({
  school: z.strictObject({
    id: z.string(),
    name: z.string(),
    address: z.string(),
    phone: z.string().nullable(),
    timezone: z.literal(SCHOOL_TIMEZONE),
    location: locationSchema,
    geofenceRadiusM: z.number(),
    plan: z.enum(SCHOOL_PLANS),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  }),
  admins: z.array(
    createUserResponseSchema.extend({
      role: z.literal(SCHOOL_SUPER_ADMIN_ROLE),
    }),
  ),
});

export type CreateSchoolDto = z.output<typeof createSchoolSchema>;
export type CreateSchoolResponseDto = z.output<
  typeof createSchoolResponseSchema
>;
