import { CustomerRepository } from '../repositories/customer.repository';
import { CustomerEntity } from '../entities/customer.entity';
export declare class FindCustomerByUuidUseCase {
    private readonly customerRepository;
    constructor(customerRepository: CustomerRepository);
    execute(uuid: string): Promise<CustomerEntity>;
}
