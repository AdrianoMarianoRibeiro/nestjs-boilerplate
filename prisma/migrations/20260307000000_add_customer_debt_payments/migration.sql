-- CreateTable
CREATE TABLE "customer_debt_payments" (
    "id" BIGSERIAL NOT NULL,
    "uuid" UUID NOT NULL DEFAULT uuidv7(),
    "customer_debt_id" BIGINT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "paid_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "customer_debt_payments_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "customer_debt_payments_uuid_key" ON "customer_debt_payments"("uuid");

-- AddForeignKey
ALTER TABLE "customer_debt_payments" ADD CONSTRAINT "customer_debt_payments_customer_debt_id_fkey" FOREIGN KEY ("customer_debt_id") REFERENCES "customer_debts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
