import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import { ProductRepository } from '../repositories/product.repository';
import { UpdateProductDto } from '../dto/update-product.dto';
import { ProductEntity } from '../entities/product.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';
import type {
  IStorageService,
  IStoredFile,
  UploadedFile,
} from '../../../common/interfaces/storage.interface';
import { PRODUCT_IMAGE_VALIDATION } from '../constants/product-image-validation.constants';

@Injectable()
export class UpdateProductUseCase {
  constructor(
    private readonly productRepository: ProductRepository,
    @Inject('IStorageService') private readonly storageService: IStorageService,
  ) {}

  async execute(
    uuid: string,
    data: UpdateProductDto,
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

    // Verificar se o produto existe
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

    // Validar categoria se fornecida
    if (data.categoryId) {
      const validation = await this.productRepository.validateProductCreation(
        data.categoryId,
        customerLicenseUuid,
        data.internalCode !== undefined ? data.internalCode : undefined,
        data.barcode !== undefined ? data.barcode : undefined,
        data.name !== undefined ? data.name : undefined,
      );

      // Verificar se a categoria existe
      if (!validation.categoryExists) {
        throw new CustomException({
          message: 'Atenção!',
          statusCode: HttpStatus.NOT_FOUND,
          data: 'Categoria não encontrada',
        });
      }

      // Verificar se o nome existe (ignorar se for o mesmo produto)
      if (validation.nameExists && data.name && product.name !== data.name) {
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
        product.internalCode !== data.internalCode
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
        product.barcode !== data.barcode
      ) {
        throw new CustomException({
          message: 'Atenção!',
          statusCode: HttpStatus.CONFLICT,
          data: 'Produto com este código de barras já existe',
        });
      }
    }

    // Processar imagens se fornecidas
    let imageData: Array<{ path: string; url: string }> = [];
    let oldImagePaths: string[] = [];

    if (images && images.length > 0) {
      // Guardar caminhos das imagens antigas para rollback
      oldImagePaths =
        product.files?.map((file) => file.path).filter(Boolean) || [];

      // Validar e salvar novas imagens usando o serviço genérico
      const storedFiles = await this.storageService.saveFiles(
        images,
        PRODUCT_IMAGE_VALIDATION,
      );
      imageData = storedFiles.map((file: IStoredFile) => ({
        path: file.path,
        url: file.url,
      }));
    }

    try {
      // Atualizar produto
      const updatedProduct = await this.productRepository.update(
        uuid,
        customerLicenseUuid,
        data,
      );

      // Se há novas imagens, atualizar no repositório
      if (imageData.length > 0) {
        // Atualizar imagens (remove antigas e adiciona novas)
        await this.productRepository.updateImages(
          uuid,
          customerLicenseUuid,
          imageData,
        );

        // Deletar imagens antigas do storage
        if (oldImagePaths.length > 0) {
          await this.storageService.deleteFiles(oldImagePaths);
        }

        // Buscar produto atualizado com as novas imagens
        return (await this.productRepository.findByUuid(
          uuid,
          customerLicenseUuid,
        )) as ProductEntity;
      }

      return updatedProduct;
    } catch (error) {
      // Rollback: deletar novas imagens salvas se a atualização falhar
      if (imageData.length > 0) {
        const filenames = imageData.map((img) => img.path);
        await this.storageService.deleteFiles(filenames);
      }
      throw error;
    }
  }
}
