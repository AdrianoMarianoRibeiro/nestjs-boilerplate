import { HttpStatus, Injectable } from '@nestjs/common';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { CustomerLicenseRepository } from '../repositories/customer-license.repository';

@Injectable()
export class DeleteCustomerLicenseUseCase {
  constructor(
    private readonly customerLicenseRepository: CustomerLicenseRepository,
  ) {}

  async execute(uuid: string): Promise<void> {
    const customerLicense =
      await this.customerLicenseRepository.findByUuid(uuid);

    const hasCustomerLicense = customerLicense ? true : false;
    if (!hasCustomerLicense) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: 'Licença de cliente não encontrada',
      });
    }

    await this.customerLicenseRepository.delete(uuid);
  }
}
