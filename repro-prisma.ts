import { PrismaClient } from '@prisma/client';

async function main() {
  const prisma = new PrismaClient({
    log: ['query', 'info', 'warn', 'error'],
  });

  try {
    console.log('--- Attempting to create user ---');
    await prisma.user.create({
      data: {
        name: 'Repro User',
        login: 'repro_' + Date.now(),
        password: 'pass',
        roles: {
          create: {
            role: {
              connect: { name: 'OPERATOR' },
            },
          },
        },
      },
    });
    console.log('Successfully created user');
  } catch (e) {
    console.error('FAILED to create user:');
    console.error(e);
  } finally {
    await prisma.$disconnect();
  }
}

main();
