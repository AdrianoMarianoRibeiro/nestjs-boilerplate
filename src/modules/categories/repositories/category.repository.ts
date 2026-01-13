import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/prisma/prisma.service';
import { CategoryEntity } from '../entities/category.entity';
import { CreateCategoryDto } from '../dto/create-category.dto';
import { UpdateCategoryDto } from '../dto/update-category.dto';

@Injectable()
export class CategoryRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateCategoryDto): Promise<CategoryEntity> {
    const category = await this.prisma.category.create({
      data,
    });
    return new CategoryEntity(category);
  }

  async findAll(): Promise<CategoryEntity[]> {
    const categories = await this.prisma.category.findMany({
      where: { deletedAt: null },
    });
    return categories.map((category) => new CategoryEntity(category));
  }

  async findById(id: bigint): Promise<CategoryEntity | null> {
    const category = await this.prisma.category.findUnique({
      where: { id, deletedAt: null },
    });
    return category ? new CategoryEntity(category) : null;
  }

  async findByUuid(uuid: string): Promise<CategoryEntity | null> {
    const category = await this.prisma.category.findUnique({
      where: { uuid, deletedAt: null },
    });
    return category ? new CategoryEntity(category) : null;
  }

  async findByName(name: string): Promise<CategoryEntity | null> {
    const category = await this.prisma.category.findFirst({
      where: { name, deletedAt: null },
    });
    return category ? new CategoryEntity(category) : null;
  }

  async update(uuid: string, data: UpdateCategoryDto): Promise<CategoryEntity> {
    const category = await this.prisma.category.update({
      where: { uuid, deletedAt: null },
      data,
    });
    return new CategoryEntity(category);
  }

  async delete(uuid: string): Promise<void> {
    await this.prisma.category.update({
      where: { uuid },
      data: { deletedAt: new Date() },
    });
  }
}
