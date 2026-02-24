import { Injectable, HttpStatus } from '@nestjs/common';
import { CustomerRepository } from '../repositories/customer.repository';
import { UserEntity } from '../../users/entities/user.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { CustomerEntity } from '../entities/customer.entity';

@Injectable()
export class SearchCustomersUseCase {
  constructor(private readonly customerRepository: CustomerRepository) {}

  async execute(
    query: string,
    currentUser: UserEntity,
  ): Promise<CustomerEntity[]> {
    const customerLicenseId = currentUser.customerLicenseId;

    if (!customerLicenseId) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    if (!query || query.length < 3) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.BAD_REQUEST,
        data: 'A busca deve conter pelo menos 3 caracteres',
      });
    }

    return this.customerRepository.search(query, customerLicenseId);
  }
}
