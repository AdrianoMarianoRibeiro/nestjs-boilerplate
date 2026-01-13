import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ProductRepository } from '../repositories/product.repository';
import { CategoryRepository } from '../../categories/repositories/category.repository';
import { CreateProductDto } from '../dto/create-product.dto';
import { ProductEntity } from '../entities/product.entity';

@Injectable()
export class CreateProductUseCase {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly categoryRepository: CategoryRepository,
  ) {}

  async execute(dto: CreateProductDto): Promise<ProductEntity> {
    const category = await this.categoryRepository.findByUuid(dto.categoryId);
    if (!category) {
      throw new NotFoundException('Category not found');
    }

    if (dto.internalCode) {
      const existing = await this.productRepository.findByCode(
        dto.internalCode,
      );
      if (existing)
        throw new ConflictException(
          'Product with this internal code already exists',
        );
    }

    if (dto.barcode) {
      const existing = await this.productRepository.findByCode(dto.barcode);
      if (existing)
        throw new ConflictException('Product with this barcode already exists');
    }

    return this.productRepository.create(dto);
  }
}
