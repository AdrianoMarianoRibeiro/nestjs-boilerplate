import { HttpStatus, Injectable } from '@nestjs/common';
import { CategoryRepository } from '../repositories/category.repository';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';

@Injectable()
export class DeleteCategoryUseCase {
  constructor(private readonly categoryRepository: CategoryRepository) {}

  async execute(uuid: string, currentUser: UserEntity): Promise<void> {
    const customerLicenseUuid = currentUser.customerLicenseUuid;

    if (!customerLicenseUuid) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    const category = await this.categoryRepository.findByUuid(
      uuid,
      customerLicenseUuid,
    );
    if (!category) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: `Categoria com UUID ${uuid} não encontrada`,
      });
    }
    await this.categoryRepository.delete(uuid, customerLicenseUuid);
  }
}
