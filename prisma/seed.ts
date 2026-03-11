import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import 'dotenv/config';
import { Pool } from 'pg';
import { CategoryEntity } from 'src/modules/categories/entities/category.entity';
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

  // Create Admins and Users
  const hashedPassword = await bcrypt.hash('Senha123', 10);

  for (let i = 1; i <= 2; i++) {
    // Create Customer License
    const customerLicense = await prisma.customerLicense.upsert({
      where: { document: `112233${i}` },
      update: {},
      create: {
        uuid: generateUuidV7(),
        name: `Empresa Demo ${i} Ltda`,
        document: `112233${i}`,
      },
    });

    // Create License for Customer License
    const expirationDate = new Date();
    expirationDate.setFullYear(expirationDate.getFullYear() + 1);

    await prisma.license.upsert({
      where: { key: `DEMO-LICENSE-KEY-${i}` },
      update: {
        customerLicenseId: customerLicense.id,
        expiresAt: expirationDate,
      },
      create: {
        uuid: generateUuidV7(),
        key: `DEMO-LICENSE-KEY-${i}`,
        validityInDays: 365,
        expiresAt: expirationDate,
        customerLicenseId: customerLicense.id,
      },
    });

    // Create 5 Categories for Customer License
    const categories: CategoryEntity[] = [];
    const categoryNames = [
      'Camisetas',
      'Calças',
      'Vestidos',
      'Acessórios',
      'Calçados',
    ];

    for (let c = 0; c < 5; c++) {
      const categoryName = `${categoryNames[c]} - Empresa ${i}`;
      const category = await prisma.category.upsert({
        where: {
          name_customerLicenseId: {
            name: categoryName,
            customerLicenseId: customerLicense.id,
          },
        },
        update: {},
        create: {
          uuid: generateUuidV7(),
          name: categoryName,
          customerLicenseId: customerLicense.id,
        },
      });
      categories.push(category);
    }
    console.log(`Created 5 categories for Customer License ${i}`);

    // Create 50 Products for Customer License
    for (let p = 1; p <= 50; p++) {
      const categoryIndex = (p - 1) % categories.length;
      const category = categories[categoryIndex];
      const productName = `Produto ${p} - ${category.name}`;
      const internalCode = `PROD-${i}-${p}`;
      const barcode = `789${i}${String(p).padStart(3, '0')}`;

      await prisma.product.upsert({
        where: {
          internalCode_customerLicenseId: {
            internalCode,
            customerLicenseId: customerLicense.id,
          },
        },
        update: {
          name: productName,
          salePrice: 50 + p * 5,
          costPrice: 30 + p * 3,
          categoryId: category.id,
          stockQuantity: 10 + p,
        },
        create: {
          uuid: generateUuidV7(),
          name: productName,
          salePrice: 50 + p * 5,
          costPrice: 30 + p * 3,
          categoryId: category.id,
          customerLicenseId: customerLicense.id,
          stockQuantity: 10 + p,
          internalCode,
          barcode,
          status: 'ACTIVE',
        },
      });
    }
    console.log(`Created 50 products for Customer License ${i}`);

    // Create Admin User
    const adminUser = await prisma.user.upsert({
      where: { login: `admin${i}` },
      update: {
        password: hashedPassword,
        userCustomerLicenses: {
          deleteMany: {},
          create: [{ customerLicenseId: customerLicense.id }],
        },
        roles: {
          deleteMany: {},
          create: [{ roleId: adminRole.id }],
        },
      },
      create: {
        uuid: generateUuidV7(),
        name: `Global Administrator ${i}`,
        login: `admin${i}`,
        password: hashedPassword,
        userCustomerLicenses: {
          create: [{ customerLicenseId: customerLicense.id }],
        },
        roles: {
          create: [{ roleId: adminRole.id }],
        },
      },
    });

    console.log(`Admin user created: ${adminUser.login}`);

    // Create 20 Operator Users
    for (let j = 1; j <= 50; j++) {
      const uuid = generateUuidV7();
      const login = `user${i}_${j}`;
      await prisma.user.upsert({
        where: { login },
        update: {
          password: hashedPassword,
          userCustomerLicenses: {
            deleteMany: {},
            create: [{ customerLicenseId: customerLicense.id }],
          },
          roles: {
            deleteMany: {},
            create: [{ roleId: operatorRole.id }],
          },
        },
        create: {
          uuid,
          name: `Operator ${j} for Admin ${i}`,
          login,
          password: hashedPassword,
          userCustomerLicenses: {
            create: [{ customerLicenseId: customerLicense.id }],
          },
          roles: {
            create: [{ roleId: operatorRole.id }],
          },
        },
      });

      const name = `Cliente ${j} for Admin ${i}`;
      const cpf = `0001112223${i}${j}`;
      await prisma.customer.upsert({
        where: { cpf },
        update: {
          name,
          phone: `119999999${i}${j}`,
          cpf,
          customerLicenseId: customerLicense.id,
        },
        create: {
          uuid,
          name,
          phone: `119999999${i}${j}`,
          cpf,
          customerLicenseId: customerLicense.id,
        },
      });
    }
    console.log(`Created 20 users for Admin ${i}`);
  }

  console.log('Seeding complete!');
}

function runSeed() {
  main()
    .catch((error) => {
      console.error(error);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}

runSeed();
