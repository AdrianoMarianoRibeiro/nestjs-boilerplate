import { hash } from "bcryptjs";
import type { PrismaClient } from "../../src/database/generated/prisma/client";

const USERS = [
  {
    email: "admin@fabricainfo.com",
    name: "Admin",
    password: "Admin@123456",
    roleSlug: "admin",
  },
  {
    email: "financeiro@fabricainfo.com",
    name: "Financeiro",
    password: "Financeiro@123456",
    roleSlug: "financeiro",
  },
] as const;

export async function seedUsers(prisma: PrismaClient) {
  console.log("Seeding users...");

  for (const userData of USERS) {
    const role = await prisma.role.findUniqueOrThrow({
      where: { slug: userData.roleSlug },
    });
    await prisma.user.upsert({
      where: { email: userData.email },
      update: {},
      create: {
        email: userData.email,
        name: userData.name,
        password: await hash(userData.password, 10),
        roleId: role.id,
      },
    });
  }

  console.log("Users seeded successfully");
}
