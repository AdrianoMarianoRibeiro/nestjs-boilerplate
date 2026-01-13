import { Injectable, NotFoundException } from '@nestjs/common';
import { ProductRepository } from '../repositories/product.repository';
import { ProductEntity } from '../entities/product.entity';

@Injectable()
export class FindProductByUuidUseCase {
  constructor(private readonly productRepository: ProductRepository) {}

  async execute(uuid: string): Promise<ProductEntity> {
    const product = await this.productRepository.findByUuid(uuid);
    if (!product) {
      throw new NotFoundException(`Product with UUID ${uuid} not found`);
    }
    return product;
  }
}
