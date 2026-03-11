import { config } from "dotenv";
import { PrismaClient } from "../src/database/generated/prisma/client";
import { execSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import Redis from "ioredis";

config({ path: ".env", override: true });
config({ path: ".env.test", override: true });

if (!process.env.APP_URL) {
  process.env.APP_URL = "http://localhost:3333";
}

function getBaseDatabaseUrl(url: string): string {
  if (!url) return url;
  const parsed = new URL(url);
  parsed.searchParams.set("schema", "public");
  parsed.searchParams.delete("options");
  return parsed.toString();
}

function databaseUrlWithSchema(baseUrl: string, schemaId: string): string {
  const url = new URL(baseUrl);

  url.searchParams.set("options", `-c search_path="${schemaId}"`);
  return url.toString();
}

async function createSchemaAndRunMigrations(
  baseUrl: string,
  schemaId: string,
): Promise<void> {
  const adapter = new PrismaPg({ connectionString: baseUrl });
  const prisma = new PrismaClient({ adapter });
  try {
    await prisma.$executeRawUnsafe(`CREATE SCHEMA IF NOT EXISTS "${schemaId}"`);
  } finally {
    await prisma.$disconnect();
  }

  process.env.DATABASE_URL = databaseUrlWithSchema(baseUrl, schemaId);
  execSync("pnpm prisma migrate deploy");
}

async function dropSchema(baseUrl: string, schemaId: string): Promise<void> {
  const adapter = new PrismaPg({ connectionString: baseUrl });
  const prisma = new PrismaClient({ adapter });
  try {
    await prisma.$executeRawUnsafe(
      `DROP SCHEMA IF EXISTS "${schemaId}" CASCADE`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

async function flushRedis(): Promise<void> {
  const host = process.env.REDIS_HOST ?? "localhost";
  const port = Number(process.env.REDIS_PORT ?? 6379);
  const password = process.env.REDIS_PASSWORD || undefined;
  const db = Number(process.env.REDIS_DB ?? 0);

  const redis = new Redis({ host, port, password, db });
  try {
    await redis.flushdb();
  } finally {
    await redis.quit();
  }
}

let schemaId: string;

beforeAll(async () => {
  await flushRedis();

  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required for e2e tests");
  }

  const baseUrl = getBaseDatabaseUrl(process.env.DATABASE_URL);
  schemaId = randomUUID();
  await createSchemaAndRunMigrations(baseUrl, schemaId);
});

afterAll(async () => {
  const baseUrl = getBaseDatabaseUrl(process.env.DATABASE_URL ?? "");
  await dropSchema(baseUrl, schemaId);
});
