import { Prisma } from "../generated/prisma/client";

export abstract class UsersRepository {
  abstract findById(
    id: string,
  ): Promise<Prisma.UserGetPayload<{ include: { role: true } }> | null>;
  abstract findByEmail(
    email: string,
  ): Promise<Prisma.UserGetPayload<{ include: { role: true } }> | null>;
  abstract updatePassword(
    userId: string,
    hashedPassword: string,
  ): Promise<void>;
}
