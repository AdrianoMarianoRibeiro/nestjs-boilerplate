import { Injectable } from '@nestjs/common';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { PrismaService } from '../../../common/prisma/prisma.service';
import { CreateProductDto } from '../dto/create-product.dto';
import { UpdateProductDto } from '../dto/update-product.dto';
import { ProductEntity } from '../entities/product.entity';

interface CreateProductData extends CreateProductDto {
  customerLicenseUuid: string;
}

@Injectable()
export class ProductRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Valida se a categoria existe e se os códigos (internalCode/barcode) já estão em uso
   * Retorna os dados necessários em uma única consulta
   */
  async validateProductCreation(
    categoryUuid: string,
    customerLicenseUuid: string,
    internalCode?: string,
    barcode?: string,
  ): Promise<{
    categoryExists: boolean;
    internalCodeExists: boolean;
    barcodeExists: boolean;
  }> {
    // Usar Promise.all para executar consultas em paralelo
    const [categoryResult, existingProducts] = await Promise.all([
      // Verificar se a categoria existe
      this.prisma.category.findFirst({
        where: {
          uuid: categoryUuid,
          customerLicense: {
            uuid: customerLicenseUuid,
          },
          deletedAt: null,
        },
        select: { id: true },
      }),

      // Verificar se já existe produto com internalCode ou barcode
      this.prisma.product.findFirst({
        where: {
          OR: [
            internalCode ? { internalCode } : {},
            barcode ? { barcode } : {},
          ].filter((obj) => Object.keys(obj).length > 0),
          customerLicense: {
            uuid: customerLicenseUuid,
          },
          deletedAt: null,
        },
        select: {
          internalCode: true,
          barcode: true,
        },
      }),
    ]);

    return {
      categoryExists: !!categoryResult,
      internalCodeExists: !!(
        existingProducts?.internalCode &&
        internalCode &&
        existingProducts.internalCode === internalCode
      ),
      barcodeExists: !!(
        existingProducts?.barcode &&
        barcode &&
        existingProducts.barcode === barcode
      ),
    };
  }

  async create(data: CreateProductData): Promise<ProductEntity> {
    const { customerLicenseUuid, categoryId, ...productData } = data;

    // Find the customer license by UUID to get the ID
    const customerLicense = await this.prisma.customerLicense.findUnique({
      where: { uuid: customerLicenseUuid },
    });

    if (!customerLicense) {
      throw new CustomException({
        statusCode: 404,
        message: 'Atenção!',
        data: `Licença não encontrada`,
      });
    }

    // Find the category by UUID to get the ID
    const category = await this.prisma.category.findUnique({
      where: { uuid: categoryId },
    });

    if (!category) {
      throw new CustomException({
        statusCode: 404,
        message: 'Atenção!',
        data: `Categoria não encontrada`,
      });
    }

    const product = await this.prisma.product.create({
      data: {
        ...productData,
        categoryId: category.id,
        customerLicenseId: customerLicense.id,
      },
    });
    return new ProductEntity({
      ...product,
      internalCode: product.internalCode ?? undefined,
      barcode: product.barcode ?? undefined,
      status: product.status as 'ACTIVE' | 'INACTIVE',
    });
  }

  async findAll(customerLicenseUuid: string): Promise<ProductEntity[]> {
    const products = await this.prisma.product.findMany({
      where: {
        customerLicense: {
          uuid: customerLicenseUuid,
        },
        deletedAt: null,
      },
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

  async findAllPaginated(
    skip: number,
    take: number,
    customerLicenseUuid: string,
    search?: string,
  ): Promise<ProductEntity[]> {
    const whereClause: any = {
      customerLicense: {
        uuid: customerLicenseUuid,
      },
      deletedAt: null,
    };

    if (search) {
      whereClause.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { internalCode: { contains: search, mode: 'insensitive' } },
        { barcode: { contains: search, mode: 'insensitive' } },
      ];
    }

    const products = await this.prisma.product.findMany({
      where: whereClause,
      skip,
      take,
      orderBy: { createdAt: 'desc' },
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

  async count(customerLicenseUuid: string, search?: string): Promise<number> {
    const whereClause: any = {
      customerLicense: {
        uuid: customerLicenseUuid,
      },
      deletedAt: null,
    };

    if (search) {
      whereClause.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { internalCode: { contains: search, mode: 'insensitive' } },
        { barcode: { contains: search, mode: 'insensitive' } },
      ];
    }

    return await this.prisma.product.count({
      where: whereClause,
    });
  }

  async findById(
    id: bigint,
    customerLicenseUuid: string,
  ): Promise<ProductEntity | null> {
    const product = await this.prisma.product.findFirst({
      where: {
        id,
        customerLicense: {
          uuid: customerLicenseUuid,
        },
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

  async findByUuid(
    uuid: string,
    customerLicenseUuid: string,
  ): Promise<ProductEntity | null> {
    const product = await this.prisma.product.findFirst({
      where: {
        uuid,
        customerLicense: {
          uuid: customerLicenseUuid,
        },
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

  async findByCode(
    code: string,
    customerLicenseUuid: string,
  ): Promise<ProductEntity | null> {
    const product = await this.prisma.product.findFirst({
      where: {
        OR: [{ internalCode: code }, { barcode: code }],
        customerLicense: {
          uuid: customerLicenseUuid,
        },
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

  async update(
    uuid: string,
    customerLicenseUuid: string,
    data: UpdateProductDto,
  ): Promise<ProductEntity> {
    // First verify the product belongs to the customer license
    const existingProduct = await this.findByUuid(uuid, customerLicenseUuid);

    if (!existingProduct) {
      throw new CustomException({
        statusCode: 404,
        message: 'Atenção!',
        data: `Produto não encontrado ou não pertence à licença do cliente`,
      });
    }

    // Prepare update data
    const updateData: any = { ...data };

    // If categoryId is provided, convert UUID to ID
    if (data.categoryId) {
      const category = await this.prisma.category.findUnique({
        where: { uuid: data.categoryId },
      });

      if (!category) {
        throw new CustomException({
          statusCode: 404,
          message: 'Atenção!',
          data: `Categoria não encontrada`,
        });
      }

      updateData.categoryId = category.id;
    }

    const product = await this.prisma.product.update({
      where: { uuid },
      data: updateData,
    });

    return new ProductEntity({
      ...product,
      internalCode: product.internalCode ?? undefined,
      barcode: product.barcode ?? undefined,
      status: product.status as 'ACTIVE' | 'INACTIVE',
    });
  }

  async delete(uuid: string, customerLicenseUuid: string): Promise<void> {
    // First verify the product belongs to the customer license
    const product = await this.findByUuid(uuid, customerLicenseUuid);

    if (!product) {
      throw new CustomException({
        statusCode: 404,
        message: 'Atenção!',
        data: `Produto não encontrado ou não pertence à licença do cliente`,
      });
    }

    await this.prisma.product.update({
      where: { uuid },
      data: { deletedAt: new Date() },
    });
  }

  async updateStock(
    uuid: string,
    customerLicenseUuid: string,
    quantity: number,
  ): Promise<void> {
    // First verify the product belongs to the customer license
    const product = await this.findByUuid(uuid, customerLicenseUuid);

    if (!product) {
      throw new CustomException({
        statusCode: 404,
        message: 'Atenção!',
        data: `Produto não encontrado ou não pertence à licença do cliente`,
      });
    }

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
