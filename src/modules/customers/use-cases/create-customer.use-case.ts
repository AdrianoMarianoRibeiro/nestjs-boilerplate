import { HttpStatus, Injectable } from '@nestjs/common';
import { CustomerRepository } from '../repositories/customer.repository';
import { CreateCustomerDto } from '../dto/create-customer.dto';
import { CustomerEntity } from '../entities/customer.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';

@Injectable()
export class CreateCustomerUseCase {
  constructor(private readonly customerRepository: CustomerRepository) {}

  async execute(
    dto: CreateCustomerDto,
    currentUser: UserEntity,
  ): Promise<CustomerEntity> {
    // Validate that user has a license
    if (!currentUser.customerLicenseId) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário deve estar vinculado a uma licença para criar clientes',
      });
    }

    const existingCustomerWithSameName =
      await this.customerRepository.findByName(
        dto.name,
        currentUser.customerLicenseId,
      );

    if (existingCustomerWithSameName) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.CONFLICT,
        data: 'Já existe um cliente com este nome para esta licença',
      });
    }

    if (dto.cpf) {
      const existingCustomer = await this.customerRepository.findByCpf(
        dto.cpf,
        currentUser.customerLicenseId,
      );
      if (existingCustomer) {
        throw new CustomException({
          message: 'Atenção!',
          statusCode: HttpStatus.CONFLICT,
          data: 'Cliente com este CPF já existe',
        });
      }
    }

    return this.customerRepository.create(dto, currentUser.customerLicenseId);
  }
}
