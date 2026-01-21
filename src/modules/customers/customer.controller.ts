import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CreateCustomerUseCase } from './use-cases/create-customer.use-case';
import { FindAllCustomersUseCase } from './use-cases/find-all-customers.use-case';
import { FindCustomerByUuidUseCase } from './use-cases/find-customer-by-id.use-case';
import { UpdateCustomerUseCase } from './use-cases/update-customer.use-case';
import { DeleteCustomerUseCase } from './use-cases/delete-customer.use-case';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuthUser } from '../../common/decorators/user-auth.decorator';
import { UserEntity } from '../users/entities/user.entity';
import { CustomerMapper } from './mappers/customer.mapper';
import {
  ApiCreateCustomer,
  ApiDeleteCustomer,
  ApiFindAllCustomers,
  ApiFindCustomerByUuid,
  ApiUpdateCustomer,
} from '../../common/decorators/docs/swagger/customers.decorator';

@Roles('ADMIN', 'OPERATOR')
@Controller('customers')
export class CustomerController {
  constructor(
    private readonly createCustomerUseCase: CreateCustomerUseCase,
    private readonly findAllCustomersUseCase: FindAllCustomersUseCase,
    private readonly findCustomerByUuidUseCase: FindCustomerByUuidUseCase,
    private readonly updateCustomerUseCase: UpdateCustomerUseCase,
    private readonly deleteCustomerUseCase: DeleteCustomerUseCase,
  ) {}

  @ApiCreateCustomer()
  @Post()
  async create(
    @Body() createCustomerDto: CreateCustomerDto,
    @AuthUser() currentUser: UserEntity,
  ) {
    const customer =
      await this.createCustomerUseCase.execute(createCustomerDto);
    return CustomerMapper.toResponse(customer);
  }

  @ApiFindAllCustomers()
  @Get()
  async findAll(@AuthUser() currentUser: UserEntity) {
    const customers = await this.findAllCustomersUseCase.execute();
    return CustomerMapper.toCollectionResponse(customers);
  }

  @ApiFindCustomerByUuid()
  @Get(':uuid')
  async findOne(
    @Param('uuid') uuid: string,
    @AuthUser() currentUser: UserEntity,
  ) {
    const customer = await this.findCustomerByUuidUseCase.execute(uuid);
    return CustomerMapper.toResponse(customer);
  }

  @ApiUpdateCustomer()
  @Put(':uuid')
  async update(
    @Param('uuid') uuid: string,
    @Body() updateCustomerDto: UpdateCustomerDto,
    @AuthUser() currentUser: UserEntity,
  ) {
    const customer = await this.updateCustomerUseCase.execute(
      uuid,
      updateCustomerDto,
    );
    return CustomerMapper.toResponse(customer);
  }

  @ApiDeleteCustomer()
  @Delete(':uuid')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('uuid') uuid: string,
    @AuthUser() currentUser: UserEntity,
  ) {
    return this.deleteCustomerUseCase.execute(uuid);
  }
}
