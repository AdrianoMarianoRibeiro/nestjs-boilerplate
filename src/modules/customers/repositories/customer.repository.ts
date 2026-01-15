import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma/prisma.service';
import { CustomerEntity } from '../entities/customer.entity';
import { CreateCustomerDto } from '../dto/create-customer.dto';
import { UpdateCustomerDto } from '../dto/update-customer.dto';

@Injectable()
export class CustomerRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateCustomerDto): Promise<CustomerEntity> {
    const customer = await this.prisma.customer.create({
      data,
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
