-- AlterTable
ALTER TABLE "customer_debts" ADD COLUMN IF NOT EXISTS "description" VARCHAR(512);

-- AlterTable: make sale_id nullable (allows debts without a sale)
ALTER TABLE "customer_debts" ALTER COLUMN "sale_id" DROP NOT NULL;
