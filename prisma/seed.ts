import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding data...');

  // Create Admin User
  const admin = await prisma.user.upsert({
    where: { login: 'admin' },
    update: {},
    create: {
      name: 'Global Administrator',
      login: 'admin',
      password: 'password123', // In real apps, this should be hashed
      role: 'ADMIN',
    },
  });

  // Create Operator User
  const operator = await prisma.user.upsert({
    where: { login: 'operator' },
    update: {},
    create: {
      name: 'Store Operator',
      login: 'operator',
      password: 'password123',
      role: 'OPERATOR',
    },
  });

  // Create Customer
  const customer = await prisma.customer.upsert({
    where: { cpf: '12345678901' },
    update: {},
    create: {
      name: 'John Doe',
      cpf: '12345678901',
      phone: '11999999999',
      address: 'Evergreen Terrace, 742',
    },
  });

  // Create Category
  const category = await prisma.category.upsert({
    where: { name: 'Shirts' },
    update: {},
    create: {
      name: 'Shirts',
    },
  });

  // Create Product
  const product = await prisma.product.upsert({
    where: { barcode: '12345678' },
    update: {},
    create: {
      name: 'Black T-Shirt',
      salePrice: 49.9,
      costPrice: 20.0,
      categoryId: category.id,
      stockQuantity: 100,
      barcode: '12345678',
      internalCode: 'TSH001',
    },
  });

  // Create License (30 days)
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 30);
  await prisma.license.create({
    data: {
      key: 'STORE-DEMO-60-DAYS',
      validityInDays: 30,
      expiresAt,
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
