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
  return parsed.toString();
}

function generateUniqueDatabaseURL(schemaId: string) {
  if (!process.env.DATABASE_URL) {
    throw new Error("Please provide a DATABASE_URL environment variable");
  }

  const url = new URL(process.env.DATABASE_URL);
  url.searchParams.set("schema", schemaId);
  return url.toString();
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

  schemaId = randomUUID();
  const databaseURL = generateUniqueDatabaseURL(schemaId);
  process.env.DATABASE_URL = databaseURL;

  execSync("pnpm prisma migrate deploy");
});

afterAll(async () => {
  const baseUrl = getBaseDatabaseUrl(process.env.DATABASE_URL ?? "");
  const adapter = new PrismaPg({ connectionString: baseUrl });
  const prisma = new PrismaClient({ adapter });

  try {
    await prisma.$executeRawUnsafe(
      `DROP SCHEMA IF EXISTS "${schemaId}" CASCADE`,
    );
  } finally {
    await prisma.$disconnect();
  }
});
