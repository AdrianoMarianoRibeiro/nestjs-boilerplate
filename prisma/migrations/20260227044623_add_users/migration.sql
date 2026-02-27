-- AlterTable
ALTER TABLE "permissions" ALTER COLUMN "id" SET DEFAULT uuidv7();

-- AlterTable
ALTER TABLE "roles" ALTER COLUMN "id" SET DEFAULT uuidv7();

-- AlterTable
ALTER TABLE "users" ALTER COLUMN "id" SET DEFAULT uuidv7();
