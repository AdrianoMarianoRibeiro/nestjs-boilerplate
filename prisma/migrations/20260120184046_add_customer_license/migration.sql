-- AlterTable
ALTER TABLE "users" ADD COLUMN     "customer_license_id" BIGINT;

-- CreateTable
CREATE TABLE "customers_licenses" (
    "id" BIGSERIAL NOT NULL,
    "uuid" UUID NOT NULL DEFAULT uuidv7(),
    "name" VARCHAR(256) NOT NULL,
    "document" VARCHAR(256) NOT NULL,
    "validity_in_days" INTEGER NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "customers_licenses_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "customers_licenses_uuid_key" ON "customers_licenses"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "customers_licenses_document_key" ON "customers_licenses"("document");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_customer_license_id_fkey" FOREIGN KEY ("customer_license_id") REFERENCES "customers_licenses"("id") ON DELETE SET NULL ON UPDATE CASCADE;
