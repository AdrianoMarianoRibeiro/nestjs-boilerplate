import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma/prisma.service';
import { UserEntity } from '../entities/user.entity';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { generateUuidV7 } from '../../../common/utils/uuid.util';

@Injectable()
export class UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateUserDto): Promise<UserEntity> {
    const user = await this.prisma.user.create({
      data: {
        ...data,
        uuid: generateUuidV7(),
      },
    });
    return new UserEntity({ ...user, role: user.role as 'ADMIN' | 'OPERATOR' });
  }

  async findAll(): Promise<UserEntity[]> {
    const users = await this.prisma.user.findMany({
      where: { deletedAt: null },
    });
    return users.map(
      (u) => new UserEntity({ ...u, role: u.role as 'ADMIN' | 'OPERATOR' }),
    );
  }

  async findByUuid(uuid: string): Promise<UserEntity | null> {
    const user = await this.prisma.user.findUnique({
      where: { uuid, deletedAt: null },
    });
    return user
      ? new UserEntity({ ...user, role: user.role as 'ADMIN' | 'OPERATOR' })
      : null;
  }

  async findByLogin(login: string): Promise<UserEntity | null> {
    const user = await this.prisma.user.findUnique({
      where: { login, deletedAt: null },
    });
    return user
      ? new UserEntity({ ...user, role: user.role as 'ADMIN' | 'OPERATOR' })
      : null;
  }

  async update(uuid: string, data: UpdateUserDto): Promise<UserEntity> {
    const user = await this.prisma.user.update({
      where: { uuid, deletedAt: null },
      data,
    });
    return new UserEntity({ ...user, role: user.role as 'ADMIN' | 'OPERATOR' });
  }

  async delete(uuid: string): Promise<void> {
    await this.prisma.user.update({
      where: { uuid },
      data: { deletedAt: new Date() },
    });
  }
}
