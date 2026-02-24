import { Module } from '@nestjs/common';
import { CustomerController } from './customer.controller';
import { CustomerRepository } from './repositories/customer.repository';
import { CreateCustomerUseCase } from './use-cases/create-customer.use-case';
import { FindAllCustomersUseCase } from './use-cases/find-all-customers.use-case';
import { FindCustomerByUuidUseCase } from './use-cases/find-customer-by-id.use-case';
import { UpdateCustomerUseCase } from './use-cases/update-customer.use-case';
import { DeleteCustomerUseCase } from './use-cases/delete-customer.use-case';
import { SearchCustomersUseCase } from './use-cases/search-customers.use-case';

@Module({
  controllers: [CustomerController],
  providers: [
    CustomerRepository,
    CreateCustomerUseCase,
    FindAllCustomersUseCase,
    FindCustomerByUuidUseCase,
    UpdateCustomerUseCase,
    DeleteCustomerUseCase,
    SearchCustomersUseCase,
  ],
  exports: [CustomerRepository],
})
export class CustomersModule {}
