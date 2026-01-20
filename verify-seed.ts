import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

interface LicenseWithCustomerLicense {
  key: string;
  expiresAt: Date;
  customerLicense?: {
    name: string;
    document: string;
  };
}

async function verify() {
  console.log('Verifying licenses...');
  const licenses = (await prisma.license.findMany({
    include: {
      customerLicense: {
        select: {
          name: true,
          document: true,
        },
      },
    },
  })) as unknown as LicenseWithCustomerLicense[];

  if (licenses.length === 0) {
    console.error('No licenses found!');
    process.exit(1);
  }

  licenses.forEach((l) => {
    console.log(
      `License Key: ${l.key} | Customer: ${l.customerLicense?.name} (${
        l.customerLicense?.document
      }) | Expires: ${l.expiresAt.toLocaleString()}`,
    );
  });

  await prisma.$disconnect();
}

verify().catch((e) => {
  console.error(e);
  process.exit(1);
});
