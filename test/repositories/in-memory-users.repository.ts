import { Prisma } from "@/database/generated/prisma/client";
import { UsersRepository } from "@/database/repositories/users.repository";

type UserWithRole = Prisma.UserGetPayload<{ include: { role: true } }>;

export class InMemoryUsersRepository implements UsersRepository {
  private items: UserWithRole[] = [];

  add(user: UserWithRole): void {
    this.items.push(user);
  }

  async findById(id: string): Promise<UserWithRole | null> {
    return this.items.find((user) => user.id === id) ?? null;
  }

  async findByEmail(email: string): Promise<UserWithRole | null> {
    return this.items.find((user) => user.email === email) ?? null;
  }
}
