import { UserWithRole } from "@/database/repositories/types/user.type";
import { randomUUID } from "crypto";

export function makeUser(overrides: Partial<UserWithRole> = {}): UserWithRole {
  const id = randomUUID();
  const roleId = randomUUID();

  return {
    id,
    name: "John Doe",
    email: `john-${id}@example.com`,
    password: "123456-hashed",
    isActive: true,
    roleId,
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
    role: {
      id: roleId,
      name: "Admin",
      slug: "admin",
      description: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
    },
    ...overrides,
  };
}
