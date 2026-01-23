import { HttpStatus, Injectable } from '@nestjs/common';
import { SaleRepository } from '../repositories/sale.repository';
import { SaleEntity } from '../entities/sale.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';
import { QueryDto } from '../../../common/dtos';

@Injectable()
export class FindAllSalesUseCase {
  constructor(private readonly saleRepository: SaleRepository) {}

  async execute(currentUser: UserEntity): Promise<SaleEntity[]> {
    const customerLicenseId = currentUser.customerLicenseId;

    if (!customerLicenseId) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    return this.saleRepository.findAll(customerLicenseId);
  }

  async executePaginated(
    queryDto: QueryDto,
    currentUser: UserEntity,
  ): Promise<{ sales: SaleEntity[]; total: number }> {
    const customerLicenseId = currentUser.customerLicenseId;

    if (!customerLicenseId) {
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

    const [sales, total] = await Promise.all([
      this.saleRepository.findAllPaginated(
        skip,
        limit,
        customerLicenseId,
        search,
      ),
      this.saleRepository.count(customerLicenseId, search),
    ]);

    return { sales, total };
  }
}
