import { HttpStatus, Injectable } from '@nestjs/common';
import { ProductRepository } from '../repositories/product.repository';
import { ProductEntity } from '../entities/product.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';

@Injectable()
export class FindProductByUuidUseCase {
  constructor(private readonly productRepository: ProductRepository) {}

  async execute(uuid: string, currentUser: UserEntity): Promise<ProductEntity> {
    const customerLicenseUuid = currentUser.customerLicenseUuid;

    if (!customerLicenseUuid) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    const product = await this.productRepository.findByUuid(
      uuid,
      customerLicenseUuid,
    );
    if (!product) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: `Produto com UUID ${uuid} não encontrado`,
      });
    }
    return product;
  }
}
