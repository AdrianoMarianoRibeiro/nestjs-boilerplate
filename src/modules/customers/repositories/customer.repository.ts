import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma/prisma.service';
import { CustomerEntity } from '../entities/customer.entity';
import { CreateCustomerDto } from '../dto/create-customer.dto';
import { UpdateCustomerDto } from '../dto/update-customer.dto';
import { CustomException } from '../../../common/exceptions/custom.exception';

@Injectable()
export class CustomerRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByName(
    name: string,
    customerLicenseId: bigint,
  ): Promise<CustomerEntity | null> {
    const customer = await this.prisma.customer.findFirst({
      where: {
        name: {
          equals: name,
          mode: 'insensitive',
        },
        customerLicenseId,
        deletedAt: null,
      },
    });

    return customer
      ? new CustomerEntity({
          ...customer,
          phone: customer.phone ?? undefined,
          cpf: customer.cpf ?? undefined,
          address: customer.address ?? undefined,
        })
      : null;
  }

  async create(
    data: CreateCustomerDto,
    customerLicenseId: bigint,
  ): Promise<CustomerEntity> {
    // Validate that customerLicenseId exists
    if (!customerLicenseId) {
      throw new CustomException({
        statusCode: 403,
        message: 'Atenção!',
        data: `Usuário deve estar vinculado a uma licença para criar clientes`,
      });
    }

    const customer = await this.prisma.customer.create({
      data: {
        name: data.name,
        phone: data.phone,
        cpf: data.cpf,
        address: data.address,
        customerLicenseId: customerLicenseId,
      },
      include: {
        customerLicense: {
          select: {
            uuid: true,
            name: true,
            document: true,
          },
        },
      },
    });
    return new CustomerEntity({
      ...customer,
      phone: customer.phone ?? undefined,
      cpf: customer.cpf ?? undefined,
      address: customer.address ?? undefined,
    });
  }

  async findAll(): Promise<CustomerEntity[]> {
    const customers = await this.prisma.customer.findMany({
      where: { deletedAt: null },
      include: {
        customerLicense: {
          select: {
            uuid: true,
            name: true,
            document: true,
          },
        },
      },
    });
    return customers.map(
      (customer) =>
        new CustomerEntity({
          ...customer,
          phone: customer.phone ?? undefined,
          cpf: customer.cpf ?? undefined,
          address: customer.address ?? undefined,
        }),
    );
  }

  async search(
    query: string,
    customerLicenseId: bigint,
  ): Promise<CustomerEntity[]> {
    const customers = await this.prisma.customer.findMany({
      where: {
        deletedAt: null,
        customerLicenseId,
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { phone: { contains: query, mode: 'insensitive' } },
        ],
      },
      take: 50, // Limit to avoid huge payloads
    });

    return customers.map(
      (customer) =>
        new CustomerEntity({
          ...customer,
          phone: customer.phone ?? undefined,
          cpf: customer.cpf ?? undefined,
          address: customer.address ?? undefined,
        }),
    );
  }

  async findAllPaginated(
    skip: number,
    take: number,
    search?: string,
    customerLicenseId?: bigint,
  ): Promise<CustomerEntity[]> {
    const whereClause: any = {
      deletedAt: null,
    };

    if (customerLicenseId) {
      whereClause.customerLicenseId = customerLicenseId;
    }

    if (search) {
      whereClause.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { cpf: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
        { address: { contains: search, mode: 'insensitive' } },
      ];
    }

    const customers = await this.prisma.customer.findMany({
      where: whereClause,
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        customerLicense: {
          select: {
            uuid: true,
            name: true,
            document: true,
          },
        },
      },
    });

    return customers.map(
      (customer) =>
        new CustomerEntity({
          ...customer,
          phone: customer.phone ?? undefined,
          cpf: customer.cpf ?? undefined,
          address: customer.address ?? undefined,
        }),
    );
  }

  async count(search?: string, customerLicenseId?: bigint): Promise<number> {
    const whereClause: any = {
      deletedAt: null,
    };

    if (customerLicenseId) {
      whereClause.customerLicenseId = customerLicenseId;
    }

    if (search) {
      whereClause.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { cpf: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
      ];
    }

    return await this.prisma.customer.count({
      where: whereClause,
    });
  }

  async findById(id: bigint): Promise<CustomerEntity | null> {
    const customer = await this.prisma.customer.findUnique({
      where: { id, deletedAt: null },
      include: {
        customerLicense: {
          select: {
            uuid: true,
            name: true,
            document: true,
          },
        },
      },
    });
    return customer
      ? new CustomerEntity({
          ...customer,
          phone: customer.phone ?? undefined,
          cpf: customer.cpf ?? undefined,
          address: customer.address ?? undefined,
        })
      : null;
  }

  async findByUuid(
    uuid: string,
    customerLicenseId?: bigint,
  ): Promise<CustomerEntity | null> {
    const whereClause: any = {
      uuid,
      deletedAt: null,
    };

    if (customerLicenseId) {
      whereClause.customerLicenseId = customerLicenseId;
    }

    const customer = await this.prisma.customer.findFirst({
      where: whereClause,
      include: {
        customerLicense: {
          select: {
            uuid: true,
            name: true,
            document: true,
          },
        },
      },
    });
    return customer
      ? new CustomerEntity({
          ...customer,
          phone: customer.phone ?? undefined,
          cpf: customer.cpf ?? undefined,
          address: customer.address ?? undefined,
        })
      : null;
  }

  async findByCpf(
    cpf: string,
    customerLicenseId?: bigint,
  ): Promise<CustomerEntity | null> {
    const whereClause: any = {
      cpf,
      deletedAt: null,
    };

    if (customerLicenseId) {
      whereClause.customerLicenseId = customerLicenseId;
    }

    const customer = await this.prisma.customer.findFirst({
      where: whereClause,
      include: {
        customerLicense: {
          select: {
            uuid: true,
            name: true,
            document: true,
          },
        },
      },
    });
    return customer
      ? new CustomerEntity({
          ...customer,
          phone: customer.phone ?? undefined,
          cpf: customer.cpf ?? undefined,
          address: customer.address ?? undefined,
        })
      : null;
  }

  async update(
    uuid: string,
    data: UpdateCustomerDto,
    customerLicenseId?: bigint,
  ): Promise<CustomerEntity> {
    // First verify the customer exists and belongs to the license
    const existingCustomer = await this.findByUuid(uuid, customerLicenseId);

    if (!existingCustomer) {
      throw new CustomException({
        statusCode: 404,
        message: 'Atenção!',
        data: `Cliente não encontrado`,
      });
    }

    const customer = await this.prisma.customer.update({
      where: { uuid, deletedAt: null },
      data,
      include: {
        customerLicense: {
          select: {
            uuid: true,
            name: true,
            document: true,
          },
        },
      },
    });
    return new CustomerEntity({
      ...customer,
      phone: customer.phone ?? undefined,
      cpf: customer.cpf ?? undefined,
      address: customer.address ?? undefined,
    });
  }

  async delete(uuid: string, customerLicenseId?: bigint): Promise<void> {
    // First verify the customer exists and belongs to the license
    const existingCustomer = await this.findByUuid(uuid, customerLicenseId);

    if (!existingCustomer) {
      throw new CustomException({
        statusCode: 404,
        message: 'Atenção!',
        data: `Cliente não encontrado`,
      });
    }

    await this.prisma.customer.update({
      where: { uuid },
      data: { deletedAt: new Date() },
    });
  }
}
