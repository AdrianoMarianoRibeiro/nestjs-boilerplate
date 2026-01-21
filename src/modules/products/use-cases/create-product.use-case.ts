import { HttpStatus, Injectable } from '@nestjs/common';
import { ProductRepository } from '../repositories/product.repository';
import { CreateProductDto } from '../dto/create-product.dto';
import { ProductEntity } from '../entities/product.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';

@Injectable()
export class CreateProductUseCase {
  constructor(private readonly productRepository: ProductRepository) {}

  async execute(
    dto: CreateProductDto,
    currentUser: UserEntity,
  ): Promise<ProductEntity> {
    const customerLicenseUuid = currentUser.customerLicenseUuid;

    if (!customerLicenseUuid) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    // Validar categoria e códigos em uma única consulta otimizada
    const validation = await this.productRepository.validateProductCreation(
      dto.categoryId,
      customerLicenseUuid,
      dto.internalCode,
      dto.barcode,
    );

    // Verificar se a categoria existe
    if (!validation.categoryExists) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: 'Categoria não encontrada',
      });
    }

    // Verificar se o código interno já existe
    if (validation.internalCodeExists) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.CONFLICT,
        data: 'Produto com este código interno já existe',
      });
    }

    // Verificar se o código de barras já existe
    if (validation.barcodeExists) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.CONFLICT,
        data: 'Produto com este código de barras já existe',
      });
    }

    return this.productRepository.create({
      ...dto,
      customerLicenseUuid,
    });
  }
}
