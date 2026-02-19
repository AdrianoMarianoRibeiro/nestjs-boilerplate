import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import { CustomException } from '../../../common/exceptions/custom.exception';
import type {
  IStorageService,
  IStoredFile,
  UploadedFile,
} from '../../../common/interfaces/storage.interface';
import { UserEntity } from '../../users/entities/user.entity';
import { PRODUCT_IMAGE_VALIDATION } from '../constants/product-image-validation.constants';
import { UpdateProductDto } from '../dto/update-product.dto';
import { FileProductEntity } from '../entities/file-product.entity';
import { ProductEntity } from '../entities/product.entity';
import { ProductRepository } from '../repositories/product.repository';
import { UpdatedDataValidator } from '../validators/updated-data.validate';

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

    // Validar categoria se fornecida
    const validation = await this.productRepository.validateProductCreation(
      data.categoryId,
      customerLicenseUuid,
      data.internalCode !== undefined ? data.internalCode : undefined,
      data.barcode !== undefined ? data.barcode : undefined,
      data.name !== undefined ? data.name : undefined,
    );
    UpdatedDataValidator.execute(validation, data, product);

    // Processar imagens se fornecidas
    let imageData: Array<{ path: string; url: string }> = [];
    let oldImagePaths: string[] = [];

    if (images && images.length > 0) {
      // Guardar caminhos das imagens antigas para rollback
      oldImagePaths =
        product!.files
          ?.map((file: FileProductEntity) => file.path)
          .filter(Boolean) || [];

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
