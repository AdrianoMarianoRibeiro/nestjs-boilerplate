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
    categoryUuid?: string,
    customerLicenseUuid?: string,
    internalCode?: string,
    barcode?: string,
    name?: string,
  ): Promise<{
    nameExists: boolean;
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
          name: true,
          internalCode: true,
          barcode: true,
        },
      }),
    ]);

    return {
      nameExists: !!(
        existingProducts?.name &&
        name &&
        existingProducts.name === name
      ),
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

  async create(
    data: CreateProductData,
    imageData?: Array<{ path: string; url: string }>,
  ): Promise<ProductEntity> {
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

    // Usar transação para garantir atomicidade (produto + imagens)
    const product = await this.prisma.$transaction(
      async (prismaTransaction) => {
        // Criar produto
        const createdProduct = await prismaTransaction.product.create({
          data: {
            ...productData,
            categoryId: category.id,
            customerLicenseId: customerLicense.id,
          },
        });

        // Criar registros de imagens se fornecidas
        if (imageData && imageData.length > 0) {
          await prismaTransaction.fileProduct.createMany({
            data: imageData.map((img) => ({
              path: img.path,
              productId: createdProduct.id,
            })),
          });
        }

        // Retornar produto com as imagens
        return await prismaTransaction.product.findUnique({
          where: { id: createdProduct.id },
          include: { files: true, category: true },
        });
      },
    );

    if (!product) {
      throw new CustomException({
        statusCode: 500,
        message: 'Atenção!',
        data: 'Erro ao criar produto',
      });
    }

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
      include: {
        files: {
          where: { deletedAt: null },
          select: {
            uuid: true,
            path: true,
            createdAt: true,
            updatedAt: true,
          },
        },
        category: {
          select: {
            uuid: true,
            name: true,
          },
        },
      },
    });

    return products.map((product) => {
      const { category, files, ...productData } = product;
      return new ProductEntity({
        ...productData,
        internalCode: product.internalCode ?? undefined,
        barcode: product.barcode ?? undefined,
        status: product.status as 'ACTIVE' | 'INACTIVE',
        category: category ? ({ ...category } as any) : undefined,
        files: files ? files.map((file) => ({ ...file }) as any) : undefined,
      });
    });
  }

  async findForSalePaginated(
    skip: number,
    take: number,
    customerLicenseUuid: string,
    search?: string,
  ): Promise<ProductEntity[]> {
    const whereClause: any = {
      customerLicense: {
        uuid: customerLicenseUuid,
      },
      status: 'ACTIVE',
      stockQuantity: {
        gt: 0,
      },
      deletedAt: null,
    };

    if (search && search.length >= 3) {
      whereClause.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { internalCode: { contains: search, mode: 'insensitive' } },
        { barcode: { contains: search, mode: 'insensitive' } },
        { category: { name: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const products = await this.prisma.product.findMany({
      where: whereClause,
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        files: {
          where: { deletedAt: null },
          select: {
            uuid: true,
            path: true,
            createdAt: true,
            updatedAt: true,
          },
        },
        category: {
          select: {
            uuid: true,
            name: true,
          },
        },
      },
    });

    return products.map((product) => {
      const { category, files, ...productData } = product;
      return new ProductEntity({
        ...productData,
        internalCode: product.internalCode ?? undefined,
        barcode: product.barcode ?? undefined,
        status: product.status as 'ACTIVE' | 'INACTIVE',
        category: category ? ({ ...category } as any) : undefined,
        files: files ? files.map((file) => ({ ...file }) as any) : undefined,
      });
    });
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

  async countForSale(
    customerLicenseUuid: string,
    search?: string,
  ): Promise<number> {
    const whereClause: any = {
      customerLicense: {
        uuid: customerLicenseUuid,
      },
      status: 'ACTIVE',
      stockQuantity: {
        gt: 0,
      },
      deletedAt: null,
    };

    if (search && search.length >= 3) {
      whereClause.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { internalCode: { contains: search, mode: 'insensitive' } },
        { barcode: { contains: search, mode: 'insensitive' } },
        { category: { name: { contains: search, mode: 'insensitive' } } },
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
      include: {
        files: {
          where: { deletedAt: null },
          select: {
            uuid: true,
            path: true,
            createdAt: true,
            updatedAt: true,
          },
        },
        category: {
          select: {
            uuid: true,
            name: true,
          },
        },
      },
    });
    if (!product) {
      return null;
    }
    const { category, files, ...productData } = product;
    return new ProductEntity({
      ...productData,
      internalCode: product.internalCode ?? undefined,
      barcode: product.barcode ?? undefined,
      status: product.status as 'ACTIVE' | 'INACTIVE',
      category: category ? ({ ...category } as any) : undefined,
      files: files ? files.map((file) => ({ ...file }) as any) : undefined,
    });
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

    // Usar transaction para garantir consistência:
    // 1. Soft delete das imagens do produto
    // 2. Soft delete do produto
    await this.prisma.$transaction(async (tx) => {
      // Soft delete das imagens associadas ao produto
      await tx.fileProduct.updateMany({
        where: {
          product: {
            uuid,
          },
          deletedAt: null,
        },
        data: {
          deletedAt: new Date(),
        },
      });

      // Soft delete do produto
      await tx.product.update({
        where: { uuid },
        data: { deletedAt: new Date() },
      });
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

  /**
   * Atualiza as imagens de um produto existente
   * Remove as imagens antigas e adiciona as novas
   */
  async updateImages(
    uuid: string,
    customerLicenseUuid: string,
    imageData: Array<{ path: string; url: string }>,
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

    // Usar transação para garantir consistência
    await this.prisma.$transaction(async (tx) => {
      // Remover imagens antigas (soft delete)
      await tx.fileProduct.updateMany({
        where: {
          product: {
            uuid,
          },
          deletedAt: null,
        },
        data: {
          deletedAt: new Date(),
        },
      });

      // Adicionar novas imagens se fornecidas
      if (imageData.length > 0) {
        const product = await tx.product.findUniqueOrThrow({
          where: { uuid },
          select: { id: true },
        });

        await tx.fileProduct.createMany({
          data: imageData.map((image) => ({
            productId: product.id,
            path: image.path,
            createdAt: new Date(),
            updatedAt: new Date(),
          })),
        });
      }
    });

    // Retornar produto atualizado - buscar novamente para garantir dados atualizados
    return this.findByUuid(uuid, customerLicenseUuid) as Promise<ProductEntity>;
  }

  async findLowStock(customerLicenseId: bigint): Promise<ProductEntity[]> {
    const products = await this.prisma.$queryRaw<any[]>`
      SELECT p.* FROM products p
      WHERE p.customer_license_id = ${customerLicenseId}
        AND p.deleted_at IS NULL
        AND p.min_stock_quantity > 0
        AND p.stock_quantity <= p.min_stock_quantity
      ORDER BY p.stock_quantity ASC
    `;
    return products.map(
      (product) =>
        new ProductEntity({
          id: product.id,
          uuid: product.uuid,
          name: product.name,
          salePrice: product.sale_price,
          costPrice: product.cost_price,
          stockQuantity: product.stock_quantity,
          minStockQuantity: product.min_stock_quantity,
          status: product.status as 'ACTIVE' | 'INACTIVE',
          internalCode: product.internal_code ?? undefined,
          barcode: product.barcode ?? undefined,
          customerLicenseId: product.customer_license_id,
          categoryId: product.category_id,
          createdAt: product.created_at,
          updatedAt: product.updated_at,
          deletedAt: product.deleted_at ?? undefined,
        }),
    );
  }
}
