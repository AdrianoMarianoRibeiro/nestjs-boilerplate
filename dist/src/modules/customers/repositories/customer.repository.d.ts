import { PrismaService } from '../../../common/prisma/prisma.service';
import { CustomerEntity } from '../entities/customer.entity';
import { CreateCustomerDto } from '../dto/create-customer.dto';
import { UpdateCustomerDto } from '../dto/update-customer.dto';
export declare class CustomerRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(data: CreateCustomerDto): Promise<CustomerEntity>;
    findAll(): Promise<CustomerEntity[]>;
    findById(id: bigint): Promise<CustomerEntity | null>;
    findByUuid(uuid: string): Promise<CustomerEntity | null>;
    findByCpf(cpf: string): Promise<CustomerEntity | null>;
    update(uuid: string, data: UpdateCustomerDto): Promise<CustomerEntity>;
    delete(uuid: string): Promise<void>;
}
