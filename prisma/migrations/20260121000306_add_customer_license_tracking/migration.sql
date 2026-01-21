-- AlterTable: Add customer_license_id to categories
ALTER TABLE "categories" ADD COLUMN "customer_license_id" BIGINT;

-- AlterTable: Add customer_license_id to products
ALTER TABLE "products" ADD COLUMN "customer_license_id" BIGINT;

-- AlterTable: Add customer_license_id to stock_movements
ALTER TABLE "stock_movements" ADD COLUMN "customer_license_id" BIGINT;

-- AlterTable: Add customer_license_id to cashier_sessions
ALTER TABLE "cashier_sessions" ADD COLUMN "customer_license_id" BIGINT;

-- AlterTable: Add customer_license_id to sales
ALTER TABLE "sales" ADD COLUMN "customer_license_id" BIGINT;

-- Set default value for existing records (use first customer_license_id)
UPDATE "categories" SET "customer_license_id" = (SELECT id FROM "customers_licenses" ORDER BY id LIMIT 1) WHERE "customer_license_id" IS NULL;
UPDATE "products" SET "customer_license_id" = (SELECT id FROM "customers_licenses" ORDER BY id LIMIT 1) WHERE "customer_license_id" IS NULL;
UPDATE "stock_movements" SET "customer_license_id" = (SELECT id FROM "customers_licenses" ORDER BY id LIMIT 1) WHERE "customer_license_id" IS NULL;
UPDATE "cashier_sessions" SET "customer_license_id" = (SELECT id FROM "customers_licenses" ORDER BY id LIMIT 1) WHERE "customer_license_id" IS NULL;
UPDATE "sales" SET "customer_license_id" = (SELECT id FROM "customers_licenses" ORDER BY id LIMIT 1) WHERE "customer_license_id" IS NULL;

-- AlterTable: Make customer_license_id NOT NULL
ALTER TABLE "categories" ALTER COLUMN "customer_license_id" SET NOT NULL;
ALTER TABLE "products" ALTER COLUMN "customer_license_id" SET NOT NULL;
ALTER TABLE "stock_movements" ALTER COLUMN "customer_license_id" SET NOT NULL;
ALTER TABLE "cashier_sessions" ALTER COLUMN "customer_license_id" SET NOT NULL;
ALTER TABLE "sales" ALTER COLUMN "customer_license_id" SET NOT NULL;

-- DropIndex: Drop old unique constraints
DROP INDEX IF EXISTS "categories_name_key";
DROP INDEX IF EXISTS "products_internal_code_key";
DROP INDEX IF EXISTS "products_barcode_key";

-- CreateIndex: Create composite unique constraints per tenant
CREATE UNIQUE INDEX "categories_name_customer_license_id_key" ON "categories"("name", "customer_license_id");
CREATE UNIQUE INDEX "products_internal_code_customer_license_id_key" ON "products"("internal_code", "customer_license_id");
CREATE UNIQUE INDEX "products_barcode_customer_license_id_key" ON "products"("barcode", "customer_license_id");

-- AddForeignKey: Add foreign key constraints
ALTER TABLE "categories" ADD CONSTRAINT "categories_customer_license_id_fkey" FOREIGN KEY ("customer_license_id") REFERENCES "customers_licenses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "products" ADD CONSTRAINT "products_customer_license_id_fkey" FOREIGN KEY ("customer_license_id") REFERENCES "customers_licenses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "stock_movements" ADD CONSTRAINT "stock_movements_customer_license_id_fkey" FOREIGN KEY ("customer_license_id") REFERENCES "customers_licenses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "cashier_sessions" ADD CONSTRAINT "cashier_sessions_customer_license_id_fkey" FOREIGN KEY ("customer_license_id") REFERENCES "customers_licenses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "sales" ADD CONSTRAINT "sales_customer_license_id_fkey" FOREIGN KEY ("customer_license_id") REFERENCES "customers_licenses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
