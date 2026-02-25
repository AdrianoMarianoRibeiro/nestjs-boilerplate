import { z } from 'zod';

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production']).default('development'),
  APP_PORT: z.coerce.number().optional().default(3333),
  DATABASE_URL: z
    .url()
    .default(
      'postgresql://postgres:postgres@localhost:5432/admin-db?schema=public',
    ),
  JWT_PRIVATE_KEY: z.string(),
  JWT_PUBLIC_KEY: z.string(),
});

export type Env = z.infer<typeof envSchema>;
