import { HttpStatus, Injectable } from '@nestjs/common';
import { CategoryRepository } from '../repositories/category.repository';
import { CreateCategoryDto } from '../dto/create-category.dto';
import { CategoryEntity } from '../entities/category.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';

@Injectable()
export class CreateCategoryUseCase {
  constructor(private readonly categoryRepository: CategoryRepository) {}

  async execute(dto: CreateCategoryDto): Promise<CategoryEntity> {
    const existing = await this.categoryRepository.findByName(dto.name);
    if (existing) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.CONFLICT,
        data: 'Categoria com este nome já existe',
      });
    }
    return this.categoryRepository.create(dto);
  }
}
