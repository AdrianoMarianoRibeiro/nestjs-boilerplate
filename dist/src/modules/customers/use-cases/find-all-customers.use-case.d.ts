import { CustomerRepository } from '../repositories/customer.repository';
import { CustomerEntity } from '../entities/customer.entity';
export declare class FindAllCustomersUseCase {
    private readonly customerRepository;
    constructor(customerRepository: CustomerRepository);
    execute(): Promise<CustomerEntity[]>;
}
