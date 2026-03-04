/*
  Warnings:

  - A unique constraint covering the columns `[name,customer_license_id]` on the table `customers` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "customers_name_customer_license_id_key" ON "customers"("name", "customer_license_id");
