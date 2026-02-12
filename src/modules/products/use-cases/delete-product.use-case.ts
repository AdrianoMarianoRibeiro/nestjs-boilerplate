import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import { CustomException } from '../../../common/exceptions/custom.exception';
import type { IStorageService } from '../../../common/interfaces/storage.interface';
import { UserEntity } from '../../users/entities/user.entity';
import { ProductRepository } from '../repositories/product.repository';
import { FileProductEntity } from '../entities/file-product.entity';

@Injectable()
export class DeleteProductUseCase {
  constructor(
    private readonly productRepository: ProductRepository,
    @Inject('IStorageService') private readonly storageService: IStorageService,
  ) {}

  async execute(uuid: string, currentUser: UserEntity): Promise<void> {
    const customerLicenseUuid = currentUser.customerLicenseUuid;

    if (!customerLicenseUuid) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    // Buscar produto com suas imagens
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

    // Guardar caminhos das imagens em uma variável
    const imagePaths: string[] =
      product.files
        ?.map((file: FileProductEntity) => file.path)
        .filter(Boolean) || [];

    // Usar transaction: deletar produto (soft delete) e depois deletar imagens do storage
    try {
      // Soft delete do produto (deleta também as imagens no banco via cascade)
      await this.productRepository.delete(uuid, customerLicenseUuid);

      // Deletar imagens do MinIO storage
      if (imagePaths.length > 0) {
        await this.storageService.deleteFiles(imagePaths);
        console.log(
          `🗑️ Deletadas ${imagePaths.length} imagens do produto ${uuid} do storage`,
        );
      }
    } catch (error) {
      console.error(
        `❌ Erro ao deletar produto ${uuid} e suas imagens:`,
        error,
      );
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.BAD_REQUEST,
        data: 'Ocorreu uma inconsistência ao deletar o produto',
      });
    }
  }
}
