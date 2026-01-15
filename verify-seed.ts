import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

interface LicenseWithUser {
  key: string;
  expiresAt: Date;
  user?: {
    login: string;
    name: string;
  };
}

async function verify() {
  console.log('Verifying licenses...');
  const licenses = (await prisma.license.findMany({
    include: {
      user: {
        select: {
          login: true,
          name: true,
        },
      },
    },
  })) as unknown as LicenseWithUser[];

  if (licenses.length === 0) {
    console.error('No licenses found!');
    process.exit(1);
  }

  licenses.forEach((l) => {
    console.log(
      `License Key: ${l.key} | User: ${l.user?.login} (${
        l.user?.name
      }) | Expires: ${l.expiresAt.toLocaleString()}`,
    );
  });

  await prisma.$disconnect();
}

verify().catch((e) => {
  console.error(e);
  process.exit(1);
});
