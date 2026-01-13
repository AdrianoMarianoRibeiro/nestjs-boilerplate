import { Injectable, NotFoundException } from '@nestjs/common';
import { CategoryRepository } from '../repositories/category.repository';

@Injectable()
export class DeleteCategoryUseCase {
  constructor(private readonly categoryRepository: CategoryRepository) {}

  async execute(uuid: string): Promise<void> {
    const category = await this.categoryRepository.findByUuid(uuid);
    if (!category) {
      throw new NotFoundException(`Category with UUID ${uuid} not found`);
    }
    await this.categoryRepository.delete(uuid);
  }
}
