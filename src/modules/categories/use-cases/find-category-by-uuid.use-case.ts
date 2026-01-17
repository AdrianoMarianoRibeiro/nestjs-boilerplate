import { HttpStatus, Injectable } from '@nestjs/common';
import { CategoryRepository } from '../repositories/category.repository';
import { CategoryEntity } from '../entities/category.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';

@Injectable()
export class FindCategoryByUuidUseCase {
  constructor(private readonly categoryRepository: CategoryRepository) {}

  async execute(uuid: string): Promise<CategoryEntity> {
    const category = await this.categoryRepository.findByUuid(uuid);
    if (!category) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: `Categoria com UUID ${uuid} não encontrada`,
      });
    }
    return category;
  }
}
