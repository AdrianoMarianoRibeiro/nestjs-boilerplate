import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma/prisma.service';
import { CategoryEntity } from '../entities/category.entity';
import { CreateCategoryDto } from '../dto/create-category.dto';
import { UpdateCategoryDto } from '../dto/update-category.dto';
import { CustomException } from '../../../common/exceptions/custom.exception';

interface CreateCategoryData extends CreateCategoryDto {
  customerLicenseUuid: string;
}

@Injectable()
export class CategoryRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateCategoryData): Promise<CategoryEntity> {
    const { customerLicenseUuid, ...categoryData } = data;

    // First, find the customer license by UUID to get the ID
    const customerLicense = await this.prisma.customerLicense.findUnique({
      where: { uuid: customerLicenseUuid },
    });

    if (!customerLicense) {
      throw new CustomException({
        statusCode: 404,
        message: 'Atenção!',
        data: `'Customer License não encontrada`,
      });
    }

    const category = await this.prisma.category.create({
      data: {
        ...categoryData,
        customerLicenseId: customerLicense.id,
      },
    });
    return new CategoryEntity(category);
  }

  async findAll(customerLicenseUuid: string): Promise<CategoryEntity[]> {
    const categories = await this.prisma.category.findMany({
      where: {
        customerLicense: {
          uuid: customerLicenseUuid,
        },
        deletedAt: null,
      },
    });
    return categories.map((category) => new CategoryEntity(category));
  }

  async findAllPaginated(
    skip: number,
    take: number,
    customerLicenseUuid: string,
    search?: string,
  ): Promise<CategoryEntity[]> {
    const whereClause: any = {
      customerLicense: {
        uuid: customerLicenseUuid,
      },
      deletedAt: null,
    };

    if (search) {
      whereClause.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const categories = await this.prisma.category.findMany({
      where: whereClause,
      skip,
      take,
      orderBy: { createdAt: 'desc' },
    });

    return categories.map((category) => new CategoryEntity(category));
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
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    return await this.prisma.category.count({
      where: whereClause,
    });
  }

  async findById(
    id: bigint,
    customerLicenseUuid: string,
  ): Promise<CategoryEntity | null> {
    const category = await this.prisma.category.findFirst({
      where: {
        id,
        customerLicense: {
          uuid: customerLicenseUuid,
        },
        deletedAt: null,
      },
    });
    return category ? new CategoryEntity(category) : null;
  }

  async findByUuid(
    uuid: string,
    customerLicenseUuid: string,
  ): Promise<CategoryEntity | null> {
    const category = await this.prisma.category.findFirst({
      where: {
        uuid,
        customerLicense: {
          uuid: customerLicenseUuid,
        },
        deletedAt: null,
      },
    });
    return category ? new CategoryEntity(category) : null;
  }

  async findByName(
    name: string,
    customerLicenseUuid: string,
  ): Promise<CategoryEntity | null> {
    const category = await this.prisma.category.findFirst({
      where: {
        name,
        customerLicense: {
          uuid: customerLicenseUuid,
        },
        deletedAt: null,
      },
    });
    return category ? new CategoryEntity(category) : null;
  }

  async update(
    uuid: string,
    customerLicenseUuid: string,
    data: UpdateCategoryDto,
  ): Promise<CategoryEntity> {
    const category = await this.prisma.category.update({
      where: { uuid },
      data: {
        ...data,
      },
    });

    // Verify the category belongs to the correct customer license
    if (category.customerLicenseId) {
      const customerLicense = await this.prisma.customerLicense.findUnique({
        where: { id: category.customerLicenseId },
      });

      if (!customerLicense || customerLicense.uuid !== customerLicenseUuid) {
        throw new CustomException({
          statusCode: 404,
          message: 'Atenção!',
          data: `Categoria não pertence à licença do cliente`,
        });
      }
    }

    return new CategoryEntity(category);
  }

  async delete(uuid: string, customerLicenseUuid: string): Promise<void> {
    // First verify the category belongs to the customer license
    const category = await this.findByUuid(uuid, customerLicenseUuid);

    if (!category) {
      throw new CustomException({
        statusCode: 404,
        message: 'Atenção!',
        data: `Categoria não encontrada ou não pertence à licença do cliente`,
      });
    }

    await this.prisma.category.update({
      where: { uuid },
      data: { deletedAt: new Date() },
    });
  }
}
