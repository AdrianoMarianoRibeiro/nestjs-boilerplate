import { HttpStatus } from '@nestjs/common';
import { CustomException } from 'src/common/exceptions/custom.exception';

interface IValidationResult {
  categoryExists: boolean;
  nameExists: boolean;
  internalCodeExists: boolean;
  barcodeExists: boolean;
}

export abstract class CreationDataValidator {
  static execute(validation: IValidationResult): void {
    // Verificar se a categoria existe
    if (!validation.categoryExists) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: 'Categoria não encontrada',
      });
    }

    // Verificar se o nome existe
    if (validation.nameExists) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.CONFLICT,
        data: 'Produto com este nome já existe',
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
  }
}
