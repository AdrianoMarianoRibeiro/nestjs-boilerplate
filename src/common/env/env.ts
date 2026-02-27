import { z } from "zod";

export const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production"]).default("development"),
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
});

export type Env = z.infer<typeof envSchema>;
