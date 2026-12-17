import { z } from 'zod';

const portSchema = z
  .string()
  .regex(/^\d+$/, 'Expected a decimal TCP port')
  .pipe(z.coerce.number<string>().int().min(1).max(65535));

const originSchema = z
  .url({ protocol: /^https?$/ })
  .refine(
    (value) => URL.parse(value)?.origin === value,
    'Expected an HTTP(S) origin without a path, query, or fragment',
  );

const secretSchema = z
  .string()
  .refine(
    (secret) => Buffer.byteLength(secret.trim()) >= 32,
    'Expected a secret of at least 32 bytes',
  );

export const envSchema = z
  .object({
    NODE_ENV: z
      .enum(['development', 'test', 'production'])
      .prefault('development'),

    API_PORT: portSchema.prefault('4000'),

    CORS_ORIGINS: z
      .string()
      .transform((value) =>
        value
          .split(',')
          .map((origin) => origin.trim())
          .filter(Boolean),
      )
      .pipe(z.array(originSchema))
      .prefault(''),

    MONGODB_URI: z
      .string()
      .trim()
      .regex(
        /^mongodb(?:\+srv)?:\/\/\S+$/,
        'Expected a MongoDB connection URI',
      ),

    MONGODB_DATABASE: z.string().regex(/^[\w-]{1,63}$/),

    PLATFORM_JWT_SECRET: secretSchema,
    JWT_REFRESH_SECRET: secretSchema,
  })
  .refine((env) => env.JWT_REFRESH_SECRET !== env.PLATFORM_JWT_SECRET, {
    path: ['JWT_REFRESH_SECRET'],
    message: 'Use different access and refresh secrets',
  });

export type AppEnv = z.output<typeof envSchema>;
