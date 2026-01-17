import { HttpStatus, Injectable } from '@nestjs/common';
import { ProductRepository } from '../repositories/product.repository';
import { CustomException } from '../../../common/exceptions/custom.exception';

@Injectable()
export class DeleteProductUseCase {
  constructor(private readonly productRepository: ProductRepository) {}

  async execute(uuid: string): Promise<void> {
    const product = await this.productRepository.findByUuid(uuid);
    if (!product) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: `Produto com UUID ${uuid} não encontrado`,
      });
    }
    await this.productRepository.delete(uuid);
  }
}
