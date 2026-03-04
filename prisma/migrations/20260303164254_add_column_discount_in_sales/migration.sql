-- AlterTable
ALTER TABLE "products" ADD COLUMN     "min_stock_quantity" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "sales" ADD COLUMN     "discount" DOUBLE PRECISION NOT NULL DEFAULT 0;
