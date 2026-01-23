import { HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma/prisma.service';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { UserEntity } from '../entities/user.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';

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

  async findByUuid(
    uuid: string,
    currentUser?: UserEntity,
  ): Promise<UserEntity | null> {
    const where: any = { uuid, deletedAt: null };

    if (currentUser?.customerLicenseId) {
      where.customerLicenseId = currentUser.customerLicenseId;
    }

    const user = await this.prisma.user.findFirst({
      where,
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

  async update(
    uuid: string,
    data: UpdateUserDto,
    currentUser?: UserEntity,
  ): Promise<UserEntity> {
    const where: any = { uuid, deletedAt: null };

    if (currentUser?.customerLicenseId) {
      where.customerLicenseId = currentUser.customerLicenseId;
    }

    // Verify existence if filtering by customerLicenseId
    if (currentUser?.customerLicenseId) {
      const exists = await this.prisma.user.findFirst({ where });
      if (!exists) {
        throw new CustomException({
          statusCode: 404,
          message: 'Atenção!',
          data: `Usuário não encontrado ou acesso negado`,
        });
      }
    }

    // Separar o campo role dos demais dados
    const { role, ...userData } = data;

    // Construir o objeto de atualização
    const updateData: any = { ...userData };

    // Se o role foi informado, atualizar a relação
    if (role) {
      // Primeiro, remover todas as roles existentes do usuário
      const existingUser = await this.prisma.user.findUnique({
        where: { uuid },
        include: { roles: true },
      });

      if (existingUser) {
        // Deletar as relações existentes
        await this.prisma.userRole.deleteMany({
          where: { userId: existingUser.id },
        });
      }

      // Adicionar a nova role
      updateData.roles = {
        create: {
          role: {
            connect: { name: role },
          },
        },
      };
    }

    const user = await this.prisma.user.update({
      where: { uuid },
      data: updateData,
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

  async delete(uuid: string, currentUser?: UserEntity): Promise<boolean> {
    const where: any = { uuid, deletedAt: null };

    if (currentUser?.customerLicenseId) {
      where.customerLicenseId = currentUser.customerLicenseId;
    }

    if (currentUser?.customerLicenseId) {
      const exists = await this.prisma.user.findFirst({ where });
      if (!exists) {
        throw new CustomException({
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Atenção!',
          data: `Usuário não encontrado ou acesso negado`,
        });
      }
    }

    await this.prisma.user.update({
      where: { uuid },
      data: { deletedAt: new Date() },
    });

    return true;
  }

  async toggleActive(
    uuid: string,
    currentUser?: UserEntity,
  ): Promise<UserEntity> {
    const userFn = await this.findByUuid(uuid, currentUser);

    if (!userFn) {
      throw new CustomException({
        statusCode: HttpStatus.NOT_FOUND,
        message: 'Atenção!',
        data: `Usuário não encontrado ou acesso negado`,
      });
    }

    const user = await this.prisma.user.update({
      where: { uuid },
      data: { isActive: !userFn.isActive },
    });

    return new UserEntity(user as unknown as UserEntity);
  }
}
