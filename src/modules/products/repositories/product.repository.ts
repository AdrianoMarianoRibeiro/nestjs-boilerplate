import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma/prisma.service';
import { ProductEntity } from '../entities/product.entity';
import { CreateProductDto } from '../dto/create-product.dto';
import { UpdateProductDto } from '../dto/update-product.dto';

@Injectable()
export class ProductRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateProductDto): Promise<ProductEntity> {
    const product = await this.prisma.product.create({
      data: {
        ...data,
        categoryId: BigInt(data.categoryId),
      },
    });
    return new ProductEntity({
      ...product,
      internalCode: product.internalCode ?? undefined,
      barcode: product.barcode ?? undefined,
      status: product.status as 'ACTIVE' | 'INACTIVE',
    });
  }

  async findAll(): Promise<ProductEntity[]> {
    const products = await this.prisma.product.findMany({
      where: { deletedAt: null },
    });
    return products.map(
      (product) =>
        new ProductEntity({
          ...product,
          internalCode: product.internalCode ?? undefined,
          barcode: product.barcode ?? undefined,
          status: product.status as 'ACTIVE' | 'INACTIVE',
        }),
    );
  }

  async findById(id: bigint): Promise<ProductEntity | null> {
    const product = await this.prisma.product.findUnique({
      where: { id, deletedAt: null },
    });
    return product
      ? new ProductEntity({
          ...product,
          internalCode: product.internalCode ?? undefined,
          barcode: product.barcode ?? undefined,
          status: product.status as 'ACTIVE' | 'INACTIVE',
        })
      : null;
  }

  async findByUuid(uuid: string): Promise<ProductEntity | null> {
    const product = await this.prisma.product.findUnique({
      where: { uuid, deletedAt: null },
    });
    return product
      ? new ProductEntity({
          ...product,
          internalCode: product.internalCode ?? undefined,
          barcode: product.barcode ?? undefined,
          status: product.status as 'ACTIVE' | 'INACTIVE',
        })
      : null;
  }

  async findByCode(code: string): Promise<ProductEntity | null> {
    const product = await this.prisma.product.findFirst({
      where: {
        OR: [{ internalCode: code }, { barcode: code }],
        deletedAt: null,
      },
    });
    return product
      ? new ProductEntity({
          ...product,
          internalCode: product.internalCode ?? undefined,
          barcode: product.barcode ?? undefined,
          status: product.status as 'ACTIVE' | 'INACTIVE',
        })
      : null;
  }

  async update(uuid: string, data: UpdateProductDto): Promise<ProductEntity> {
    const product = await this.prisma.product.update({
      where: { uuid, deletedAt: null },
      data: {
        ...data,
        categoryId: data.categoryId ? BigInt(data.categoryId) : undefined,
      },
    });
    return new ProductEntity({
      ...product,
      internalCode: product.internalCode ?? undefined,
      barcode: product.barcode ?? undefined,
      status: product.status as 'ACTIVE' | 'INACTIVE',
    });
  }

  async delete(uuid: string): Promise<void> {
    await this.prisma.product.update({
      where: { uuid },
      data: { deletedAt: new Date() },
    });
  }

  async updateStock(uuid: string, quantity: number): Promise<void> {
    await this.prisma.product.update({
      where: { uuid },
      data: {
        stockQuantity: {
          increment: quantity,
        },
      },
    });
  }
}
