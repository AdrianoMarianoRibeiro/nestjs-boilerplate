import { HttpStatus, Injectable } from '@nestjs/common';
import { SaleRepository } from '../repositories/sale.repository';
import { SaleEntity } from '../entities/sale.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';

@Injectable()
export class FindSaleByUuidUseCase {
  constructor(private readonly saleRepository: SaleRepository) {}

  async execute(uuid: string, currentUser: UserEntity): Promise<SaleEntity> {
    const customerLicenseId = currentUser.customerLicenseId;

    if (!customerLicenseId) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    const sale = await this.saleRepository.findByUuid(uuid, customerLicenseId);
    if (!sale) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: `Venda com UUID ${uuid} não encontrada`,
      });
    }
    return sale;
  }
}
