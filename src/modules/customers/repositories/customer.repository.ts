import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma/prisma.service';
import { CustomerEntity } from '../entities/customer.entity';
import { CreateCustomerDto } from '../dto/create-customer.dto';
import { UpdateCustomerDto } from '../dto/update-customer.dto';
import { CustomException } from 'src/common/exceptions/custom.exception';

@Injectable()
export class CustomerRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateCustomerDto): Promise<CustomerEntity> {
    // Look up the CustomerLicense by UUID to get its BigInt ID
    const customerLicense = await this.prisma.customerLicense.findUnique({
      where: { uuid: data.customerLicenseId },
      select: { id: true },
    });

    if (!customerLicense) {
      throw new CustomException({
        statusCode: 404,
        message: 'Atenção!',
        data: `Licença não encontrada`,
      });
    }

    const customer = await this.prisma.customer.create({
      data: {
        name: data.name,
        phone: data.phone,
        cpf: data.cpf,
        address: data.address,
        customerLicenseId: customerLicense.id,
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

  async findByUuid(uuid: string): Promise<CustomerEntity | null> {
    const customer = await this.prisma.customer.findUnique({
      where: { uuid, deletedAt: null },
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

  async findByCpf(cpf: string): Promise<CustomerEntity | null> {
    const customer = await this.prisma.customer.findUnique({
      where: { cpf, deletedAt: null },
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

  async update(uuid: string, data: UpdateCustomerDto): Promise<CustomerEntity> {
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

  async delete(uuid: string): Promise<void> {
    await this.prisma.customer.update({
      where: { uuid },
      data: { deletedAt: new Date() },
    });
  }
}
