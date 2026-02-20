-- AlterTable
ALTER TABLE "products" ADD COLUMN     "min_stock_quantity" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "tokens_blacklist" ALTER COLUMN "updated_at" DROP DEFAULT;

-- CreateTable
CREATE TABLE "customer_debts" (
    "id" BIGSERIAL NOT NULL,
    "uuid" UUID NOT NULL DEFAULT uuidv7(),
    "sale_id" BIGINT NOT NULL,
    "customer_id" BIGINT NOT NULL,
    "customer_license_id" BIGINT NOT NULL,
    "total_amount" DOUBLE PRECISION NOT NULL,
    "paid_amount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "installments_count" INTEGER NOT NULL,
    "status" VARCHAR(256) NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "customer_debts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "customer_debt_installments" (
    "id" BIGSERIAL NOT NULL,
    "uuid" UUID NOT NULL DEFAULT uuidv7(),
    "customer_debt_id" BIGINT NOT NULL,
    "installment_number" INTEGER NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "due_date" TIMESTAMP(3) NOT NULL,
    "paid_at" TIMESTAMP(3),
    "status" VARCHAR(256) NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "customer_debt_installments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dashboard_summaries" (
    "id" BIGSERIAL NOT NULL,
    "uuid" UUID NOT NULL DEFAULT uuidv7(),
    "customer_license_id" BIGINT NOT NULL,
    "date" DATE NOT NULL,
    "total_sales_count" INTEGER NOT NULL DEFAULT 0,
    "total_sales_amount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "canceled_sales_count" INTEGER NOT NULL DEFAULT 0,
    "canceled_sales_amount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "payment_cash_amount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "payment_credit_amount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "payment_debit_amount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "payment_pix_amount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "payment_term_amount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "total_items_sold" INTEGER NOT NULL DEFAULT 0,
    "stock_movements_in" INTEGER NOT NULL DEFAULT 0,
    "stock_movements_out" INTEGER NOT NULL DEFAULT 0,
    "debt_created_amount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "debt_paid_amount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "cashier_sessions_opened" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "dashboard_summaries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dashboard_transactions" (
    "id" BIGSERIAL NOT NULL,
    "uuid" UUID NOT NULL DEFAULT uuidv7(),
    "customer_license_id" BIGINT NOT NULL,
    "type" VARCHAR(256) NOT NULL,
    "reference_uuid" UUID,
    "amount" DOUBLE PRECISION,
    "description" VARCHAR(512),
    "metadata" JSONB,
    "occurred_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "dashboard_transactions_pkey" PRIMARY KEY ("id")
);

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
CREATE UNIQUE INDEX "customer_debts_uuid_key" ON "customer_debts"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "customer_debts_sale_id_key" ON "customer_debts"("sale_id");

-- CreateIndex
CREATE UNIQUE INDEX "customer_debt_installments_uuid_key" ON "customer_debt_installments"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "dashboard_summaries_uuid_key" ON "dashboard_summaries"("uuid");

-- CreateIndex
CREATE INDEX "dashboard_summaries_customer_license_id_date_idx" ON "dashboard_summaries"("customer_license_id", "date");

-- CreateIndex
CREATE UNIQUE INDEX "dashboard_summaries_customer_license_id_date_key" ON "dashboard_summaries"("customer_license_id", "date");

-- CreateIndex
CREATE UNIQUE INDEX "dashboard_transactions_uuid_key" ON "dashboard_transactions"("uuid");

-- CreateIndex
CREATE INDEX "dashboard_transactions_customer_license_id_type_idx" ON "dashboard_transactions"("customer_license_id", "type");

-- CreateIndex
CREATE INDEX "dashboard_transactions_customer_license_id_occurred_at_idx" ON "dashboard_transactions"("customer_license_id", "occurred_at");

-- CreateIndex
CREATE UNIQUE INDEX "cashier_movements_uuid_key" ON "cashier_movements"("uuid");

-- AddForeignKey
ALTER TABLE "customer_debts" ADD CONSTRAINT "customer_debts_sale_id_fkey" FOREIGN KEY ("sale_id") REFERENCES "sales"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "customer_debts" ADD CONSTRAINT "customer_debts_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "customer_debts" ADD CONSTRAINT "customer_debts_customer_license_id_fkey" FOREIGN KEY ("customer_license_id") REFERENCES "customers_licenses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "customer_debt_installments" ADD CONSTRAINT "customer_debt_installments_customer_debt_id_fkey" FOREIGN KEY ("customer_debt_id") REFERENCES "customer_debts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dashboard_summaries" ADD CONSTRAINT "dashboard_summaries_customer_license_id_fkey" FOREIGN KEY ("customer_license_id") REFERENCES "customers_licenses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dashboard_transactions" ADD CONSTRAINT "dashboard_transactions_customer_license_id_fkey" FOREIGN KEY ("customer_license_id") REFERENCES "customers_licenses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cashier_movements" ADD CONSTRAINT "cashier_movements_cashier_session_id_fkey" FOREIGN KEY ("cashier_session_id") REFERENCES "cashier_sessions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cashier_movements" ADD CONSTRAINT "cashier_movements_customer_license_id_fkey" FOREIGN KEY ("customer_license_id") REFERENCES "customers_licenses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
