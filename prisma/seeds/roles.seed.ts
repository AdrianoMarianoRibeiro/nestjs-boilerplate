import type { PrismaClient } from "../../src/database/generated/prisma/client";

const ROLES = [
  {
    name: "Admin",
    slug: "admin",
    description: "Administrador com acesso total",
    permissionKeys: [{ action: "manage" as const, subject: "all" }],
  },
  {
    name: "Financeiro",
    slug: "financeiro",
    description: "Acesso ao módulo financeiro",
    permissionKeys: [],
  },
] as const;

export async function seedRoles(prisma: PrismaClient) {
  console.log("Seeding roles...");

  for (const roleData of ROLES) {
    const { permissionKeys, ...role } = roleData;
    const createdRole = await prisma.role.upsert({
      where: { slug: role.slug },
      update: { name: role.name, description: role.description ?? undefined },
      create: role,
    });

    for (const key of permissionKeys) {
      const permission = await prisma.permission.findUniqueOrThrow({
        where: { action_subject: key },
      });
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: createdRole.id,
            permissionId: permission.id,
          },
        },
        update: {},
        create: {
          roleId: createdRole.id,
          permissionId: permission.id,
        },
      });
    }
  }

  console.log("Roles seeded successfully");
}
