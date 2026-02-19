import { HttpStatus, Injectable } from '@nestjs/common';
import { LicenseRepository } from '../repositories/license.repository';
import { LicenseEntity } from '../entities/license.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';

@Injectable()
export class GetLicenseStatusUseCase {
  constructor(private readonly licenseRepository: LicenseRepository) {}

  async execute(currentUser: UserEntity): Promise<LicenseEntity | null> {
    const customerLicenseId = currentUser.customerLicenseId;

    if (!customerLicenseId) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    return this.licenseRepository.findByCustomerLicenseId(customerLicenseId);
  }
}
