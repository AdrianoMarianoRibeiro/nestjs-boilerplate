import { HttpStatus, Injectable } from '@nestjs/common';
import { CategoryRepository } from '../repositories/category.repository';
import { CustomException } from '../../../common/exceptions/custom.exception';

@Injectable()
export class DeleteCategoryUseCase {
  constructor(private readonly categoryRepository: CategoryRepository) {}

  async execute(uuid: string): Promise<void> {
    const category = await this.categoryRepository.findByUuid(uuid);
    if (!category) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: `Categoria com UUID ${uuid} não encontrada`,
      });
    }
    await this.categoryRepository.delete(uuid);
  }
}
