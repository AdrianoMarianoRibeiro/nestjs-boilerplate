-- CreateTable
CREATE TABLE "tokens_blacklist" (
    "id" BIGSERIAL NOT NULL,
    "uuid" UUID NOT NULL DEFAULT uuidv7(),
    "token" TEXT NOT NULL,
    "user_id" BIGINT NOT NULL,
    "reason" VARCHAR(256),
    "expires_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "tokens_blacklist_pkey" PRIMARY KEY ("id")
);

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

-- AddForeignKey
ALTER TABLE "tokens_blacklist" ADD CONSTRAINT "tokens_blacklist_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
