import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma.service";
import { UsersRepository } from "../users.repository";
import { UserWithRole } from "../types/user.type";

@Injectable()
export class PrismaUsersRepository implements UsersRepository {
  constructor(private prisma: PrismaService) {}

  async findById(id: string): Promise<UserWithRole | null> {
    return this.prisma.user.findFirst({
      where: {
        id,
        deletedAt: null,
        role: { deletedAt: null },
      },
      include: {
        role: true,
      },
    });
  }

  async findByEmail(email: string): Promise<UserWithRole | null> {
    return this.prisma.user.findFirst({
      where: {
        email,
        deletedAt: null,
        role: { deletedAt: null },
      },
      include: {
        role: true,
      },
    });
  }

  async updatePassword(userId: string, hashedPassword: string): Promise<void> {
    await this.prisma.user.updateMany({
      where: {
        id: userId,
        deletedAt: null,
        role: { deletedAt: null },
      },
      data: { password: hashedPassword },
    });
  }
}
