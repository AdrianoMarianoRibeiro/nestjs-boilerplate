import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import * as bcrypt from 'bcrypt';
import { generateUuidV7 } from '../src/common/utils/uuid.util';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Seeding database...');

  // Create Permissions
  const permissions = [
    { uuid: generateUuidV7(), name: 'USERS_VIEW' },
    { uuid: generateUuidV7(), name: 'USERS_MANAGE' },
    { uuid: generateUuidV7(), name: 'PRODUCTS_VIEW' },
    { uuid: generateUuidV7(), name: 'PRODUCTS_MANAGE' },
    { uuid: generateUuidV7(), name: 'SALES_VIEW' },
    { uuid: generateUuidV7(), name: 'SALES_EXECUTE' },
    { uuid: generateUuidV7(), name: 'STOCK_MANAGE' },
    { uuid: generateUuidV7(), name: 'CASHIER_MANAGE' },
  ];

  for (const permission of permissions) {
    await prisma.permission.upsert({
      where: { name: permission.name },
      update: {},
      create: permission,
    });
  }

  // Create Roles
  const adminRole = await prisma.role.upsert({
    where: { name: 'ADMIN' },
    update: {
      permissions: {
        deleteMany: {},
        create: (await prisma.permission.findMany()).map((permission) => ({
          permissionId: permission.id,
        })),
      },
    },
    create: {
      uuid: generateUuidV7(),
      name: 'ADMIN',
      permissions: {
        create: (await prisma.permission.findMany()).map((permission) => ({
          permissionId: permission.id,
        })),
      },
    },
  });

  const operatorRole = await prisma.role.upsert({
    where: { name: 'OPERATOR' },
    update: {
      permissions: {
        deleteMany: {},
        create: (
          await prisma.permission.findMany({
            where: {
              name: {
                in: [
                  'PRODUCTS_VIEW',
                  'SALES_EXECUTE',
                  'STOCK_MANAGE',
                  'USERS_VIEW',
                ],
              },
            },
          })
        ).map((p) => ({ permissionId: p.id })),
      },
    },
    create: {
      uuid: generateUuidV7(),
      name: 'OPERATOR',
      permissions: {
        create: (
          await prisma.permission.findMany({
            where: {
              name: {
                in: [
                  'PRODUCTS_VIEW',
                  'SALES_EXECUTE',
                  'STOCK_MANAGE',
                  'USERS_VIEW',
                ],
              },
            },
          })
        ).map((p) => ({ permissionId: p.id })),
      },
    },
  });

  // Users to seed
  const hashedPassword = await bcrypt.hash('Senha123', 10);

  const adminUser = await prisma.user.upsert({
    where: { login: 'admin' },
    update: {
      password: hashedPassword,
      roles: {
        deleteMany: {},
        create: [{ roleId: adminRole.id }],
      },
    },
    create: {
      uuid: generateUuidV7(),
      name: 'Global Administrator',
      login: 'admin',
      password: hashedPassword,
      roles: {
        create: [{ roleId: adminRole.id }],
      },
    },
  });

  const operatorUser = await prisma.user.upsert({
    where: { login: 'operator' },
    update: {
      password: hashedPassword,
      roles: {
        deleteMany: {},
        create: [{ roleId: operatorRole.id }],
      },
    },
    create: {
      uuid: generateUuidV7(),
      name: 'Store Operator',
      login: 'operator',
      password: hashedPassword,
      roles: {
        create: [{ roleId: operatorRole.id }],
      },
    },
  });

  // Create Licenses
  const expirationDate = new Date();
  expirationDate.setFullYear(expirationDate.getFullYear() + 1);

  await prisma.license.upsert({
    where: { key: 'ADMIN-LICENSE-KEY' },
    update: {
      userId: adminUser.id,
      expiresAt: expirationDate,
    },
    create: {
      uuid: generateUuidV7(),
      key: 'ADMIN-LICENSE-KEY',
      validityInDays: 365,
      expiresAt: expirationDate,
      userId: adminUser.id,
    },
  });

  await prisma.license.upsert({
    where: { key: 'OPERATOR-LICENSE-KEY' },
    update: {
      userId: operatorUser.id,
      expiresAt: expirationDate,
    },
    create: {
      uuid: generateUuidV7(),
      key: 'OPERATOR-LICENSE-KEY',
      validityInDays: 365,
      expiresAt: expirationDate,
      userId: operatorUser.id,
    },
  });

  console.log('Seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
