import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import { CustomException } from '../../../common/exceptions/custom.exception';
import type {
  IStorageService,
  IStoredFile,
  UploadedFile,
} from '../../../common/interfaces/storage.interface';
import { UserEntity } from '../../users/entities/user.entity';
import { PRODUCT_IMAGE_VALIDATION } from '../constants/product-image-validation.constants';
import { CreateProductDto } from '../dto/create-product.dto';
import { ProductEntity } from '../entities/product.entity';
import { ProductRepository } from '../repositories/product.repository';

@Injectable()
export class CreateProductUseCase {
  constructor(
    private readonly productRepository: ProductRepository,
    @Inject('IStorageService') private readonly storageService: IStorageService,
  ) {}

  async execute(
    dto: CreateProductDto,
    currentUser: UserEntity,
    images?: UploadedFile[],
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
      dto.name,
    );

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

    // Processar imagens se fornecidas
    let imageData: Array<{ path: string; url: string }> = [];
    if (images && images.length > 0) {
      // Validar e salvar imagens usando o serviço genérico
      const storedFiles = await this.storageService.saveFiles(
        images,
        PRODUCT_IMAGE_VALIDATION,
      );
      imageData = storedFiles.map((file: IStoredFile) => ({
        path: file.path,
        url: file.url,
      }));
    }

    // Criar produto com imagens
    try {
      return await this.productRepository.create(
        {
          ...dto,
          customerLicenseUuid,
        },
        imageData,
      );
    } catch (error) {
      // Rollback: deletar imagens salvas se a criação do produto falhar
      if (imageData.length > 0) {
        const filenames = imageData.map(
          (img: { path: string; url: string }) => img.path,
        );
        await this.storageService.deleteFiles(filenames);
      }
      throw error;
    }
  }
}
