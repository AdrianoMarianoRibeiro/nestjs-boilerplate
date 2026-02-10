import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import { CustomException } from '../../../common/exceptions/custom.exception';
import type {
  IStorageService,
  UploadedFile,
} from '../../../common/interfaces/storage.interface';
import { UserEntity } from '../../users/entities/user.entity';
import { PRODUCT_IMAGE_VALIDATION } from '../constants/product-image-validation.constants';
import { ProductEntity } from '../entities/product.entity';
import { ProductRepository } from '../repositories/product.repository';

/**
 * UseCase para atualizar imagens de um produto existente
 *
 * Segue princípios da Clean Architecture:
 * - Lógica de negócio centralizada no UseCase
 * - Injeção de dependência para desacoplamento
 * - Tratamento de erro com rollback automático
 * - Validação de permissões e existência de recursos
 */
@Injectable()
export class UpdateProductImagesUseCase {
  constructor(
    private readonly productRepository: ProductRepository,
    @Inject('IStorageService') private readonly storageService: IStorageService,
  ) {}

  /**
   * Atualiza as imagens de um produto existente
   *
   * @param productUuid - UUID do produto a ser atualizado
   * @param currentUser - Usuário autenticado que faz a solicitação
   * @param newImages - Array de novas imagens para substituir as existentes
   * @returns Produto atualizado com novas imagens
   *
   * @throws CustomException se produto não encontrado ou usuário sem permissão
   */
  async execute(
    productUuid: string,
    currentUser: UserEntity,
    newImages: UploadedFile[],
  ): Promise<ProductEntity> {
    const customerLicenseUuid = currentUser.customerLicenseUuid;

    if (!customerLicenseUuid) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    // Buscar produto existente e validar propriedade
    const existingProduct = await this.productRepository.findByUuid(
      productUuid,
      customerLicenseUuid,
    );

    if (!existingProduct) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: 'Produto não encontrado',
      });
    }

    // Processar novas imagens se fornecidas
    let newImageData: Array<{ path: string; url: string }> = [];
    if (newImages && newImages.length > 0) {
      // Validar e salvar novas imagens usando o serviço genérico
      const storedFiles = await this.storageService.saveFiles(
        newImages,
        PRODUCT_IMAGE_VALIDATION,
      );
      newImageData = storedFiles.map((file) => ({
        path: file.path,
        url: file.url,
      }));
    }

    // Obter caminhos das imagens antigas para remoção posterior
    const oldImagePaths = existingProduct.files?.map((file) => file.path) || [];

    try {
      // Atualizar produto com novas imagens
      const updatedProduct = await this.productRepository.updateImages(
        productUuid,
        customerLicenseUuid,
        newImageData,
      );

      // Remover imagens antigas do storage (após sucesso da atualização)
      if (oldImagePaths.length > 0) {
        await this.storageService.deleteFiles(oldImagePaths);
      }

      return updatedProduct;
    } catch (error) {
      // Rollback: deletar novas imagens salvas se a atualização falhar
      if (newImageData.length > 0) {
        const newFilenames = newImageData.map((img) => img.path);
        await this.storageService.deleteFiles(newFilenames);
      }
      throw error;
    }
  }
}
