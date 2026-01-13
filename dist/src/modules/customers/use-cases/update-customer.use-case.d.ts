import { CustomerRepository } from '../repositories/customer.repository';
import { UpdateCustomerDto } from '../dto/update-customer.dto';
import { CustomerEntity } from '../entities/customer.entity';
export declare class UpdateCustomerUseCase {
    private readonly customerRepository;
    constructor(customerRepository: CustomerRepository);
    execute(uuid: string, data: UpdateCustomerDto): Promise<CustomerEntity>;
}
