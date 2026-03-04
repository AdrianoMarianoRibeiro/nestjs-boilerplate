-- CreateTable
CREATE TABLE "cashier_movements" (
    "id" BIGSERIAL NOT NULL,
    "uuid" UUID NOT NULL DEFAULT uuidv7(),
    "cashier_session_id" BIGINT NOT NULL,
    "customer_license_id" BIGINT NOT NULL,
    "type" VARCHAR(256) NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "description" VARCHAR(512),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "cashier_movements_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "cashier_movements_uuid_key" ON "cashier_movements"("uuid");

-- AddForeignKey
ALTER TABLE "cashier_movements" ADD CONSTRAINT "cashier_movements_cashier_session_id_fkey" FOREIGN KEY ("cashier_session_id") REFERENCES "cashier_sessions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cashier_movements" ADD CONSTRAINT "cashier_movements_customer_license_id_fkey" FOREIGN KEY ("customer_license_id") REFERENCES "customers_licenses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
