import { HttpStatus, Injectable } from '@nestjs/common';
import { ProductRepository } from '../repositories/product.repository';
import { CategoryRepository } from '../../categories/repositories/category.repository';
import { CreateProductDto } from '../dto/create-product.dto';
import { ProductEntity } from '../entities/product.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';

@Injectable()
export class CreateProductUseCase {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly categoryRepository: CategoryRepository,
  ) {}

  async execute(dto: CreateProductDto): Promise<ProductEntity> {
    const category = await this.categoryRepository.findByUuid(dto.categoryId);
    if (!category) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: 'Categoria não encontrada',
      });
    }

    if (dto.internalCode) {
      const existing = await this.productRepository.findByCode(
        dto.internalCode,
      );
      if (existing) {
        throw new CustomException({
          message: 'Atenção!',
          statusCode: HttpStatus.CONFLICT,
          data: 'Produto com este código interno já existe',
        });
      }
    }

    if (dto.barcode) {
      const existing = await this.productRepository.findByCode(dto.barcode);
      if (existing) {
        throw new CustomException({
          message: 'Atenção!',
          statusCode: HttpStatus.CONFLICT,
          data: 'Produto com este código de barras já existe',
        });
      }
    }

    return this.productRepository.create(dto);
  }
}
