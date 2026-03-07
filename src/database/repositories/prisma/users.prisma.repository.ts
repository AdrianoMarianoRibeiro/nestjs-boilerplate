import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma.service";
import { UsersRepository } from "../users.repository";
import { UserWithRole } from "../types/user.type";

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

  async updatePassword(userId: string, hashedPassword: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId, deletedAt: null },
      data: { password: hashedPassword },
    });
  }
}
