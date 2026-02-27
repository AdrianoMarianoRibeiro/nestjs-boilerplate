import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma.service";
import { Prisma } from "../../generated/prisma/client";
import { UsersRepository } from "../users.repository";

type UserWithRole = Prisma.UserGetPayload<{ include: { role: true } }>;

@Injectable()
export class PrismaUsersRepository implements UsersRepository {
  constructor(private prisma: PrismaService) {}

  async findById(id: string): Promise<UserWithRole | null> {
    const user = await this.prisma.user.findUnique({
      where: { id, deletedAt: null },
      include: {
        role: true,
      },
    });

    return user;
  }

  async findByEmail(email: string): Promise<UserWithRole | null> {
    const user = await this.prisma.user.findUnique({
      where: { email, deletedAt: null },
      include: {
        role: true,
      },
    });

    return user;
  }
}
