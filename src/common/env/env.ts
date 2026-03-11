import { z } from "zod";

export const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  APP_PORT: z.coerce.number().optional().default(3333),
  DATABASE_URL: z
    .url()
    .default(
      "postgresql://postgres:postgres@localhost:5432/admin-db?schema=public",
    ),
  JWT_PRIVATE_KEY: z.string(),
  JWT_PUBLIC_KEY: z.string(),
  JWT_ACCESS_TOKEN_EXPIRES_IN: z.string().default("1h"),
  JWT_REFRESH_TOKEN_EXPIRES_IN: z.string().default("7d"),
  REDIS_HOST: z.string(),
  REDIS_PORT: z.coerce.number(),
  REDIS_PASSWORD: z.string().optional(),
  REDIS_DB: z.coerce.number().optional().default(0),
  POSTMARK_API_KEY: z.string(),
  POSTMARK_FROM_EMAIL: z.string(),
  POSTMARK_FROM_NAME: z.string(),
  CORS_ORIGIN: z.string().default("*"),
  APP_URL: z.url(),
  PASSWORD_RESET_TOKEN_TTL: z.coerce.number().optional().default(3600),
});

export type Env = z.infer<typeof envSchema>;
