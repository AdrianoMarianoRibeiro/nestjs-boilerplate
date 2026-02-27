import type { PrismaClient } from "../../src/database/generated/prisma/client";

const PERMISSIONS = [
  {
    action: "manage" as const,
    subject: "all",
    description: "Acesso total ao sistema",
  },
  {
    action: "manage" as const,
    subject: "User",
    description: "Gerenciar usuários",
  },
  {
    action: "read" as const,
    subject: "User",
    description: "Visualizar usuários",
  },
  { action: "create" as const, subject: "User", description: "Criar usuários" },
  {
    action: "update" as const,
    subject: "User",
    description: "Editar usuários",
  },
  {
    action: "delete" as const,
    subject: "User",
    description: "Excluir usuários",
  },
];

export async function seedPermissions(prisma: PrismaClient) {
  console.log("Seeding permissions...");

  for (const { action, subject, description } of PERMISSIONS) {
    await prisma.permission.upsert({
      where: {
        action_subject: { action, subject },
      },
      update: { description },
      create: { action, subject, description },
    });
  }

  console.log("Permissions seeded successfully");
}
