import { HttpStatus } from '@nestjs/common';
import { CustomException } from 'src/common/exceptions/custom.exception';
import { UpdateProductDto } from '../dto/update-product.dto';
import { ProductEntity } from '../entities/product.entity';

interface IValidationResult {
  categoryExists: boolean;
  nameExists: boolean;
  internalCodeExists: boolean;
  barcodeExists: boolean;
}

export abstract class UpdatedDataValidator {
  static execute(
    validation: IValidationResult,
    data: UpdateProductDto,
    product: ProductEntity | null = null,
  ): void {
    if (!product) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: `Produto não encontrado`,
      });
    }

    // Verificar se a categoria existe
    if (!validation.categoryExists) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: 'Categoria não encontrada',
      });
    }

    // Verificar se o nome existe (ignorar se for o mesmo produto)
    if (validation.nameExists && data.name && product?.name !== data.name) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.CONFLICT,
        data: 'Produto com este nome já existe',
      });
    }

    // Verificar se o código interno existe (ignorar se for o mesmo produto)
    if (
      validation.internalCodeExists &&
      data.internalCode &&
      product?.internalCode !== data.internalCode
    ) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.CONFLICT,
        data: 'Produto com este código interno já existe',
      });
    }

    // Verificar se o código de barras existe (ignorar se for o mesmo produto)
    if (
      validation.barcodeExists &&
      data.barcode &&
      product?.barcode !== data.barcode
    ) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.CONFLICT,
        data: 'Produto com este código de barras já existe',
      });
    }
  }
}
