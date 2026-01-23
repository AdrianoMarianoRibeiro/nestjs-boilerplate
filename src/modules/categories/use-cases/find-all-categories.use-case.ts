import { HttpStatus, Injectable } from '@nestjs/common';
import { CategoryRepository } from '../repositories/category.repository';
import { CategoryEntity } from '../entities/category.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';
import { QueryDto } from '../../../common/dtos';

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

  async executePaginated(
    queryDto: QueryDto,
    currentUser: UserEntity,
  ): Promise<{ categories: CategoryEntity[]; total: number }> {
    const customerLicenseUuid = currentUser.customerLicenseUuid;

    if (!customerLicenseUuid) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    const page = queryDto.page || 1;
    const limit = queryDto.limit || 10;
    const skip = (page - 1) * limit;
    const search = queryDto.search;

    const [categories, total] = await Promise.all([
      this.categoryRepository.findAllPaginated(
        skip,
        limit,
        customerLicenseUuid,
        search,
      ),
      this.categoryRepository.count(customerLicenseUuid, search),
    ]);

    return { categories, total };
  }
}
