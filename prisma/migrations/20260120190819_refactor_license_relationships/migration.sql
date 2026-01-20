/*
  Warnings:

  - You are about to drop the column `expires_at` on the `customers_licenses` table. All the data in the column will be lost.
  - You are about to drop the column `is_active` on the `customers_licenses` table. All the data in the column will be lost.
  - You are about to drop the column `validity_in_days` on the `customers_licenses` table. All the data in the column will be lost.
  - You are about to drop the column `user_id` on the `licenses` table. All the data in the column will be lost.
  - Added the required column `customer_license_id` to the `licenses` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "licenses" DROP CONSTRAINT "licenses_user_id_fkey";

-- AlterTable
ALTER TABLE "customers_licenses" DROP COLUMN "expires_at",
DROP COLUMN "is_active",
DROP COLUMN "validity_in_days";

-- AlterTable
ALTER TABLE "licenses" DROP COLUMN "user_id",
ADD COLUMN     "customer_license_id" BIGINT NOT NULL;

-- AddForeignKey
ALTER TABLE "licenses" ADD CONSTRAINT "licenses_customer_license_id_fkey" FOREIGN KEY ("customer_license_id") REFERENCES "customers_licenses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
