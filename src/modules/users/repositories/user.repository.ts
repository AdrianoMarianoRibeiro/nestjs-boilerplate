import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma/prisma.service';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { UserEntity } from '../entities/user.entity';

interface CreateUserData extends CreateUserDto {
  customerLicenseId?: bigint | null;
}

@Injectable()
export class UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateUserData): Promise<UserEntity> {
    const { role, ...userData } = data;
    const user = await this.prisma.user.create({
      data: {
        ...userData,
        roles: {
          create: {
            role: {
              connect: { name: role },
            },
          },
        },
      },
      include: {
        roles: {
          include: {
            role: true,
          },
        },
      },
    });
    return new UserEntity(user as unknown as UserEntity);
  }

  async findAll(): Promise<UserEntity[]> {
    const users = await this.prisma.user.findMany({
      where: { deletedAt: null },
      include: {
        roles: {
          include: {
            role: true,
          },
        },
      },
    });
    return users.map((user) => new UserEntity(user as unknown as UserEntity));
  }

  async findAllPaginated(
    page: number,
    limit: number,
    currentUser: UserEntity,
    search?: string,
  ): Promise<{ users: UserEntity[]; total: number }> {
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where: {
          deletedAt: null,
          customerLicenseId: currentUser.customerLicenseId,
          OR: search
            ? [
                { name: { contains: search, mode: 'insensitive' } },
                { login: { contains: search, mode: 'insensitive' } },
              ]
            : undefined,
        },
        skip,
        take: limit,
        include: {
          roles: {
            include: {
              role: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({
        where: {
          deletedAt: null,
          customerLicenseId: currentUser.customerLicenseId,
          OR: search
            ? [
                { name: { contains: search, mode: 'insensitive' } },
                { login: { contains: search, mode: 'insensitive' } },
              ]
            : undefined,
        },
      }),
    ]);

    return {
      users: users.map((user) => new UserEntity(user as unknown as UserEntity)),
      total,
    };
  }

  async findById(id: bigint): Promise<UserEntity | null> {
    const user = await this.prisma.user.findUnique({
      where: { id, deletedAt: null },
      include: {
        roles: {
          include: {
            role: {
              include: {
                permissions: {
                  include: {
                    permission: true,
                  },
                },
              },
            },
          },
        },
      },
    });
    return user ? new UserEntity(user as unknown as UserEntity) : null;
  }

  async findByUuid(uuid: string): Promise<UserEntity | null> {
    const user = await this.prisma.user.findUnique({
      where: { uuid, deletedAt: null },
      include: {
        roles: {
          include: {
            role: {
              include: {
                permissions: {
                  include: {
                    permission: true,
                  },
                },
              },
            },
          },
        },
      },
    });
    return user ? new UserEntity(user as unknown as UserEntity) : null;
  }

  async findByUuidWithRelations(uuid: string): Promise<UserEntity | null> {
    const user = await this.prisma.user.findUnique({
      where: { uuid, deletedAt: null },
      include: {
        roles: {
          include: {
            role: {
              include: {
                permissions: {
                  include: {
                    permission: true,
                  },
                },
              },
            },
          },
        },
        customerLicense: {
          include: {
            licenses: {
              where: { deletedAt: null },
              orderBy: { createdAt: 'desc' },
            },
          },
        },
      },
    });
    return user ? new UserEntity(user as unknown as UserEntity) : null;
  }

  async findByLogin(login: string): Promise<UserEntity | null> {
    const user = await this.prisma.user.findUnique({
      where: { login, deletedAt: null },
      include: {
        roles: {
          include: {
            role: {
              include: {
                permissions: {
                  include: {
                    permission: true,
                  },
                },
              },
            },
          },
        },
        customerLicense: true, // Incluir customerLicense para obter o UUID
      },
    });
    return user ? new UserEntity(user as unknown as UserEntity) : null;
  }

  async update(uuid: string, data: UpdateUserDto): Promise<UserEntity> {
    const user = await this.prisma.user.update({
      where: { uuid, deletedAt: null },
      data,
      include: {
        roles: {
          include: {
            role: true,
          },
        },
      },
    });
    return new UserEntity(user as unknown as UserEntity);
  }

  async delete(uuid: string): Promise<void> {
    await this.prisma.user.update({
      where: { uuid },
      data: { deletedAt: new Date() },
    });
  }
}
