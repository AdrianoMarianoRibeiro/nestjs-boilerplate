-- CreateTable
CREATE TABLE "users" (
    "id" BIGSERIAL NOT NULL,
    "uuid" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "login" VARCHAR(256) NOT NULL,
    "password" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users_customer_licenses" (
    "user_id" BIGINT NOT NULL,
    "customer_license_id" BIGINT NOT NULL,

    CONSTRAINT "users_customer_licenses_pkey" PRIMARY KEY ("user_id","customer_license_id")
);

-- CreateTable
CREATE TABLE "roles" (
    "id" BIGSERIAL NOT NULL,
    "uuid" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" VARCHAR(256) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "permissions" (
    "id" BIGSERIAL NOT NULL,
    "uuid" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" VARCHAR(256) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "permissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "customers" (
    "id" BIGSERIAL NOT NULL,
    "uuid" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" VARCHAR(256) NOT NULL,
    "phone" VARCHAR(256),
    "cpf" VARCHAR(256),
    "address" VARCHAR(256),
    "customer_license_id" BIGINT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "customers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "roles_users" (
    "user_id" BIGINT NOT NULL,
    "role_id" BIGINT NOT NULL,

    CONSTRAINT "roles_users_pkey" PRIMARY KEY ("user_id","role_id")
);

-- CreateTable
CREATE TABLE "permissions_roles" (
    "role_id" BIGINT NOT NULL,
    "permission_id" BIGINT NOT NULL,

    CONSTRAINT "permissions_roles_pkey" PRIMARY KEY ("role_id","permission_id")
);

-- CreateTable
CREATE TABLE "categories" (
    "id" BIGSERIAL NOT NULL,
    "uuid" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" VARCHAR(256) NOT NULL,
    "customer_license_id" BIGINT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "products" (
    "id" BIGSERIAL NOT NULL,
    "uuid" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" VARCHAR(256) NOT NULL,
    "sale_price" DOUBLE PRECISION NOT NULL,
    "cost_price" DOUBLE PRECISION NOT NULL,
    "status" VARCHAR(256) NOT NULL DEFAULT 'ACTIVE',
    "category_id" BIGINT NOT NULL,
    "customer_license_id" BIGINT NOT NULL,
    "stock_quantity" INTEGER NOT NULL DEFAULT 0,
    "min_stock_quantity" INTEGER NOT NULL DEFAULT 0,
    "internal_code" VARCHAR(256),
    "barcode" VARCHAR(256),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "stock_movements" (
    "id" BIGSERIAL NOT NULL,
    "uuid" UUID NOT NULL DEFAULT gen_random_uuid(),
    "product_id" BIGINT NOT NULL,
    "customer_license_id" BIGINT NOT NULL,
    "type" VARCHAR(256) NOT NULL,
    "quantity" INTEGER NOT NULL,
    "reason" VARCHAR(256),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "stock_movements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cashier_sessions" (
    "id" BIGSERIAL NOT NULL,
    "uuid" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" BIGINT NOT NULL,
    "customer_license_id" BIGINT NOT NULL,
    "opening_balance" DOUBLE PRECISION NOT NULL,
    "closing_balance" DOUBLE PRECISION,
    "status" VARCHAR(256) NOT NULL,
    "opened_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "closed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "cashier_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sales" (
    "id" BIGSERIAL NOT NULL,
    "uuid" UUID NOT NULL DEFAULT gen_random_uuid(),
    "customer_id" BIGINT,
    "user_id" BIGINT NOT NULL,
    "cashier_session_id" BIGINT NOT NULL,
    "customer_license_id" BIGINT NOT NULL,
    "total_value" DOUBLE PRECISION NOT NULL,
    "discount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "status" VARCHAR(256) NOT NULL DEFAULT 'OPEN',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "sales_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sale_items" (
    "id" BIGSERIAL NOT NULL,
    "uuid" UUID NOT NULL DEFAULT gen_random_uuid(),
    "sale_id" BIGINT NOT NULL,
    "product_id" BIGINT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "sale_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sale_payments" (
    "id" BIGSERIAL NOT NULL,
    "uuid" UUID NOT NULL DEFAULT gen_random_uuid(),
    "sale_id" BIGINT NOT NULL,
    "method" VARCHAR(256) NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "installments" INTEGER DEFAULT 1,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "sale_payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "licenses" (
    "id" BIGSERIAL NOT NULL,
    "uuid" UUID NOT NULL DEFAULT gen_random_uuid(),
    "key" VARCHAR(256) NOT NULL,
    "validity_in_days" INTEGER NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "customer_license_id" BIGINT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "licenses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "file_products" (
    "id" BIGSERIAL NOT NULL,
    "uuid" UUID NOT NULL DEFAULT gen_random_uuid(),
    "path" VARCHAR(400) NOT NULL,
    "product_id" BIGINT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "file_products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "customers_licenses" (
    "id" BIGSERIAL NOT NULL,
    "uuid" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" VARCHAR(256) NOT NULL,
    "document" VARCHAR(256) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "customers_licenses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "customer_debts" (
    "id" BIGSERIAL NOT NULL,
    "uuid" UUID NOT NULL DEFAULT gen_random_uuid(),
    "sale_id" BIGINT,
    "description" VARCHAR(512),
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
CREATE TABLE "customer_debt_payments" (
    "id" BIGSERIAL NOT NULL,
    "uuid" UUID NOT NULL DEFAULT gen_random_uuid(),
    "customer_debt_id" BIGINT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "paid_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "customer_debt_payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "customer_debt_installments" (
    "id" BIGSERIAL NOT NULL,
    "uuid" UUID NOT NULL DEFAULT gen_random_uuid(),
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
CREATE TABLE "tokens_blacklist" (
    "id" BIGSERIAL NOT NULL,
    "uuid" UUID NOT NULL DEFAULT gen_random_uuid(),
    "token" TEXT NOT NULL,
    "user_id" BIGINT NOT NULL,
    "reason" VARCHAR(256),
    "expires_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "tokens_blacklist_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dashboard_summaries" (
    "id" BIGSERIAL NOT NULL,
    "uuid" UUID NOT NULL DEFAULT gen_random_uuid(),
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
    "uuid" UUID NOT NULL DEFAULT gen_random_uuid(),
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
    "uuid" UUID NOT NULL DEFAULT gen_random_uuid(),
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
CREATE UNIQUE INDEX "users_uuid_key" ON "users"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "users_login_key" ON "users"("login");

-- CreateIndex
CREATE UNIQUE INDEX "roles_uuid_key" ON "roles"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "roles_name_key" ON "roles"("name");

-- CreateIndex
CREATE UNIQUE INDEX "permissions_uuid_key" ON "permissions"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "permissions_name_key" ON "permissions"("name");

-- CreateIndex
CREATE UNIQUE INDEX "customers_uuid_key" ON "customers"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "customers_cpf_key" ON "customers"("cpf");

-- CreateIndex
CREATE UNIQUE INDEX "customers_name_customer_license_id_key" ON "customers"("name", "customer_license_id");

-- CreateIndex
CREATE UNIQUE INDEX "categories_uuid_key" ON "categories"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "categories_name_customer_license_id_key" ON "categories"("name", "customer_license_id");

-- CreateIndex
CREATE UNIQUE INDEX "products_uuid_key" ON "products"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "products_internal_code_customer_license_id_key" ON "products"("internal_code", "customer_license_id");

-- CreateIndex
CREATE UNIQUE INDEX "products_barcode_customer_license_id_key" ON "products"("barcode", "customer_license_id");

-- CreateIndex
CREATE UNIQUE INDEX "stock_movements_uuid_key" ON "stock_movements"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "cashier_sessions_uuid_key" ON "cashier_sessions"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "sales_uuid_key" ON "sales"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "sale_items_uuid_key" ON "sale_items"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "sale_payments_uuid_key" ON "sale_payments"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "licenses_uuid_key" ON "licenses"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "licenses_key_key" ON "licenses"("key");

-- CreateIndex
CREATE UNIQUE INDEX "file_products_uuid_key" ON "file_products"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "customers_licenses_uuid_key" ON "customers_licenses"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "customers_licenses_document_key" ON "customers_licenses"("document");

-- CreateIndex
CREATE UNIQUE INDEX "customer_debts_uuid_key" ON "customer_debts"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "customer_debts_sale_id_key" ON "customer_debts"("sale_id");

-- CreateIndex
CREATE UNIQUE INDEX "customer_debt_payments_uuid_key" ON "customer_debt_payments"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "customer_debt_installments_uuid_key" ON "customer_debt_installments"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "tokens_blacklist_uuid_key" ON "tokens_blacklist"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "tokens_blacklist_token_key" ON "tokens_blacklist"("token");

-- CreateIndex
CREATE INDEX "tokens_blacklist_token_idx" ON "tokens_blacklist"("token");

-- CreateIndex
CREATE INDEX "tokens_blacklist_expires_at_idx" ON "tokens_blacklist"("expires_at");

-- CreateIndex
CREATE INDEX "tokens_blacklist_user_id_idx" ON "tokens_blacklist"("user_id");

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
ALTER TABLE "users_customer_licenses" ADD CONSTRAINT "users_customer_licenses_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users_customer_licenses" ADD CONSTRAINT "users_customer_licenses_customer_license_id_fkey" FOREIGN KEY ("customer_license_id") REFERENCES "customers_licenses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "customers" ADD CONSTRAINT "customers_customer_license_id_fkey" FOREIGN KEY ("customer_license_id") REFERENCES "customers_licenses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "roles_users" ADD CONSTRAINT "roles_users_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "roles_users" ADD CONSTRAINT "roles_users_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "permissions_roles" ADD CONSTRAINT "permissions_roles_permission_id_fkey" FOREIGN KEY ("permission_id") REFERENCES "permissions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "permissions_roles" ADD CONSTRAINT "permissions_roles_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "categories" ADD CONSTRAINT "categories_customer_license_id_fkey" FOREIGN KEY ("customer_license_id") REFERENCES "customers_licenses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_customer_license_id_fkey" FOREIGN KEY ("customer_license_id") REFERENCES "customers_licenses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stock_movements" ADD CONSTRAINT "stock_movements_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stock_movements" ADD CONSTRAINT "stock_movements_customer_license_id_fkey" FOREIGN KEY ("customer_license_id") REFERENCES "customers_licenses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cashier_sessions" ADD CONSTRAINT "cashier_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cashier_sessions" ADD CONSTRAINT "cashier_sessions_customer_license_id_fkey" FOREIGN KEY ("customer_license_id") REFERENCES "customers_licenses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sales" ADD CONSTRAINT "sales_cashier_session_id_fkey" FOREIGN KEY ("cashier_session_id") REFERENCES "cashier_sessions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sales" ADD CONSTRAINT "sales_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sales" ADD CONSTRAINT "sales_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sales" ADD CONSTRAINT "sales_customer_license_id_fkey" FOREIGN KEY ("customer_license_id") REFERENCES "customers_licenses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sale_items" ADD CONSTRAINT "sale_items_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sale_items" ADD CONSTRAINT "sale_items_sale_id_fkey" FOREIGN KEY ("sale_id") REFERENCES "sales"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sale_payments" ADD CONSTRAINT "sale_payments_sale_id_fkey" FOREIGN KEY ("sale_id") REFERENCES "sales"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "licenses" ADD CONSTRAINT "licenses_customer_license_id_fkey" FOREIGN KEY ("customer_license_id") REFERENCES "customers_licenses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "file_products" ADD CONSTRAINT "file_products_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "customer_debts" ADD CONSTRAINT "customer_debts_sale_id_fkey" FOREIGN KEY ("sale_id") REFERENCES "sales"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "customer_debts" ADD CONSTRAINT "customer_debts_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "customer_debts" ADD CONSTRAINT "customer_debts_customer_license_id_fkey" FOREIGN KEY ("customer_license_id") REFERENCES "customers_licenses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "customer_debt_payments" ADD CONSTRAINT "customer_debt_payments_customer_debt_id_fkey" FOREIGN KEY ("customer_debt_id") REFERENCES "customer_debts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "customer_debt_installments" ADD CONSTRAINT "customer_debt_installments_customer_debt_id_fkey" FOREIGN KEY ("customer_debt_id") REFERENCES "customer_debts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tokens_blacklist" ADD CONSTRAINT "tokens_blacklist_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dashboard_summaries" ADD CONSTRAINT "dashboard_summaries_customer_license_id_fkey" FOREIGN KEY ("customer_license_id") REFERENCES "customers_licenses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dashboard_transactions" ADD CONSTRAINT "dashboard_transactions_customer_license_id_fkey" FOREIGN KEY ("customer_license_id") REFERENCES "customers_licenses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cashier_movements" ADD CONSTRAINT "cashier_movements_cashier_session_id_fkey" FOREIGN KEY ("cashier_session_id") REFERENCES "cashier_sessions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cashier_movements" ADD CONSTRAINT "cashier_movements_customer_license_id_fkey" FOREIGN KEY ("customer_license_id") REFERENCES "customers_licenses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
