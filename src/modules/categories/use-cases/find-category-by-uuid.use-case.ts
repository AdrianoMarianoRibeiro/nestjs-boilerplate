import { Injectable, NotFoundException } from '@nestjs/common';
import { CategoryRepository } from '../repositories/category.repository';
import { CategoryEntity } from '../entities/category.entity';

@Injectable()
export class FindCategoryByUuidUseCase {
  constructor(private readonly categoryRepository: CategoryRepository) {}

  async execute(uuid: string): Promise<CategoryEntity> {
    const category = await this.categoryRepository.findByUuid(uuid);
    if (!category) {
      throw new NotFoundException(`Category with UUID ${uuid} not found`);
    }
    return category;
  }
}
