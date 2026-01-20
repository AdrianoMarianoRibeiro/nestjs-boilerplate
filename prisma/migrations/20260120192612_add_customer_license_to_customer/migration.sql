/*
  Warnings:

  - Added the required column `customer_license_id` to the `customers` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "customers" ADD COLUMN     "customer_license_id" BIGINT NOT NULL;

-- AddForeignKey
ALTER TABLE "customers" ADD CONSTRAINT "customers_customer_license_id_fkey" FOREIGN KEY ("customer_license_id") REFERENCES "customers_licenses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
