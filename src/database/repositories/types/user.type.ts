import { Prisma } from "@/database/generated/prisma/client";

export type UserWithRole = Prisma.UserGetPayload<{ include: { role: true } }>;
