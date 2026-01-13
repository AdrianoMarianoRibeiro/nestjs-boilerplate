import { CreateCustomerUseCase } from './use-cases/create-customer.use-case';
import { FindAllCustomersUseCase } from './use-cases/find-all-customers.use-case';
import { FindCustomerByUuidUseCase } from './use-cases/find-customer-by-id.use-case';
import { UpdateCustomerUseCase } from './use-cases/update-customer.use-case';
import { DeleteCustomerUseCase } from './use-cases/delete-customer.use-case';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
export declare class CustomerController {
    private readonly createCustomerUseCase;
    private readonly findAllCustomersUseCase;
    private readonly findCustomerByUuidUseCase;
    private readonly updateCustomerUseCase;
    private readonly deleteCustomerUseCase;
    constructor(createCustomerUseCase: CreateCustomerUseCase, findAllCustomersUseCase: FindAllCustomersUseCase, findCustomerByUuidUseCase: FindCustomerByUuidUseCase, updateCustomerUseCase: UpdateCustomerUseCase, deleteCustomerUseCase: DeleteCustomerUseCase);
    create(createCustomerDto: CreateCustomerDto): Promise<import("../../common/utils/hateoas.util").HateoasResponse<import("./entities/customer.entity").CustomerEntity>>;
    findAll(): Promise<import("../../common/utils/hateoas.util").HateoasResponse<import("./entities/customer.entity").CustomerEntity[]>>;
    findOne(uuid: string): Promise<import("../../common/utils/hateoas.util").HateoasResponse<import("./entities/customer.entity").CustomerEntity>>;
    update(uuid: string, updateCustomerDto: UpdateCustomerDto): Promise<import("../../common/utils/hateoas.util").HateoasResponse<import("./entities/customer.entity").CustomerEntity>>;
    remove(uuid: string): Promise<void>;
}
