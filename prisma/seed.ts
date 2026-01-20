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

  // Create Customer License
  const customerLicense = await prisma.customerLicense.upsert({
    where: { document: '112233' },
    update: {},
    create: {
      uuid: generateUuidV7(),
      name: 'Empresa Demo Ltda',
      document: '112233',
    },
  });

  // Create Users
  const hashedPassword = await bcrypt.hash('Senha123', 10);

  const adminUser = await prisma.user.upsert({
    where: { login: 'admin' },
    update: {
      password: hashedPassword,
      customerLicenseId: customerLicense.id,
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
      customerLicenseId: customerLicense.id,
      roles: {
        create: [{ roleId: adminRole.id }],
      },
    },
  });

  const operatorUser = await prisma.user.upsert({
    where: { login: 'operator' },
    update: {
      password: hashedPassword,
      customerLicenseId: customerLicense.id,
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
      customerLicenseId: customerLicense.id,
      roles: {
        create: [{ roleId: operatorRole.id }],
      },
    },
  });

  // Create License for Customer License
  const expirationDate = new Date();
  expirationDate.setFullYear(expirationDate.getFullYear() + 1);

  await prisma.license.upsert({
    where: { key: 'DEMO-LICENSE-KEY' },
    update: {
      customerLicenseId: customerLicense.id,
      expiresAt: expirationDate,
    },
    create: {
      uuid: generateUuidV7(),
      key: 'DEMO-LICENSE-KEY',
      validityInDays: 365,
      expiresAt: expirationDate,
      customerLicenseId: customerLicense.id,
    },
  });

  // Create Customers linked to Customer License
  await prisma.customer.upsert({
    where: { cpf: '12345678901' },
    update: {
      customerLicenseId: customerLicense.id,
    },
    create: {
      uuid: generateUuidV7(),
      name: 'João da Silva',
      cpf: '12345678901',
      phone: '(11) 98765-4321',
      address: 'Rua das Flores, 123',
      customerLicenseId: customerLicense.id,
    },
  });

  await prisma.customer.upsert({
    where: { cpf: '98765432100' },
    update: {
      customerLicenseId: customerLicense.id,
    },
    create: {
      uuid: generateUuidV7(),
      name: 'Maria Santos',
      cpf: '98765432100',
      phone: '(11) 91234-5678',
      address: 'Av. Principal, 456',
      customerLicenseId: customerLicense.id,
    },
  });

  console.log('Seeding complete!');
  console.log('Customer License created:', customerLicense.name);
  console.log('Admin user created:', adminUser.login);
  console.log('Operator user created:', operatorUser.login);
  console.log('License created and linked to customer license');
  console.log('Customers created: João da Silva, Maria Santos');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
