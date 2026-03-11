import { UserWithRole } from "@/database/repositories/types/user.type";
import { UsersRepository } from "@/database/repositories/users.repository";

export class InMemoryUsersRepository implements UsersRepository {
  private items: UserWithRole[] = [];

  add(user: UserWithRole): void {
    this.items.push(user);
  }

  async findById(id: string): Promise<UserWithRole | null> {
    return (
      this.items.find(
        (user) =>
          user.id === id &&
          user.deletedAt === null &&
          user.role?.deletedAt === null,
      ) ?? null
    );
  }

  async findByEmail(email: string): Promise<UserWithRole | null> {
    return (
      this.items.find(
        (user) =>
          user.email === email &&
          user.deletedAt === null &&
          user.role?.deletedAt === null,
      ) ?? null
    );
  }

  async updatePassword(userId: string, hashedPassword: string): Promise<void> {
    const user = this.items.find(
      (u) =>
        u.id === userId && u.deletedAt === null && u.role?.deletedAt === null,
    );
    if (user) user.password = hashedPassword;
  }
}
