import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/database/generated/prisma/client";
import { seedPermissions } from "./seeds/permissions.seed";
import { seedRoles } from "./seeds/roles.seed";
import { seedUsers } from "./seeds/users.seed";
import "dotenv/config";

const connectionString = process.env.DATABASE_URL ?? "";
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database...");

  await seedPermissions(prisma);
  await seedRoles(prisma);
  await seedUsers(prisma);

  console.log("Database seeded successfully");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
