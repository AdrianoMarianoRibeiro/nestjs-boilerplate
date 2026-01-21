import { HttpStatus, Injectable } from '@nestjs/common';
import { CategoryRepository } from '../repositories/category.repository';
import { CategoryEntity } from '../entities/category.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';

@Injectable()
export class FindAllCategoriesUseCase {
  constructor(private readonly categoryRepository: CategoryRepository) {}

  async execute(currentUser: UserEntity): Promise<CategoryEntity[]> {
    const customerLicenseUuid = currentUser.customerLicenseUuid;

    if (!customerLicenseUuid) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    return this.categoryRepository.findAll(customerLicenseUuid);
  }
}
