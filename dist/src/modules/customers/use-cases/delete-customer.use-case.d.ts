import { CustomerRepository } from '../repositories/customer.repository';
export declare class DeleteCustomerUseCase {
    private readonly customerRepository;
    constructor(customerRepository: CustomerRepository);
    execute(uuid: string): Promise<void>;
}
