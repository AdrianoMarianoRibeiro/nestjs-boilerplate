import { UserWithRole } from "@/database/repositories/types/user.type";

let userCount = 1;

export function makeUser(overrides: Partial<UserWithRole> = {}): UserWithRole {
  const id = `user-${userCount++}`;

  return {
    id,
    name: "John Doe",
    email: `john-${id}@example.com`,
    password: "123456-hashed",
    isActive: true,
    roleId: "role-1",
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
    role: {
      id: "role-1",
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
