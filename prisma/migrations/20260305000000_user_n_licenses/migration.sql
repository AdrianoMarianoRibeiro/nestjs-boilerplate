-- CreateTable
CREATE TABLE "users_customer_licenses" (
    "user_id" BIGINT NOT NULL,
    "customer_license_id" BIGINT NOT NULL,

    CONSTRAINT "users_customer_licenses_pkey" PRIMARY KEY ("user_id","customer_license_id")
);

-- Migrate existing user -> license data
INSERT INTO "users_customer_licenses" ("user_id", "customer_license_id")
SELECT "id", "customer_license_id" FROM "users"
WHERE "customer_license_id" IS NOT NULL;

-- DropForeignKey (if exists - Prisma may not have named it)
ALTER TABLE "users" DROP CONSTRAINT IF EXISTS "users_customer_license_id_fkey";

-- DropColumn
ALTER TABLE "users" DROP COLUMN "customer_license_id";

-- AddForeignKey
ALTER TABLE "users_customer_licenses" ADD CONSTRAINT "users_customer_licenses_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users_customer_licenses" ADD CONSTRAINT "users_customer_licenses_customer_license_id_fkey" FOREIGN KEY ("customer_license_id") REFERENCES "customers_licenses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
