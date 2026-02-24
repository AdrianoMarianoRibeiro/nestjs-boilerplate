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
  Query,
} from '@nestjs/common';
import { CreateCustomerUseCase } from './use-cases/create-customer.use-case';
import { FindAllCustomersUseCase } from './use-cases/find-all-customers.use-case';
import { FindCustomerByUuidUseCase } from './use-cases/find-customer-by-id.use-case';
import { UpdateCustomerUseCase } from './use-cases/update-customer.use-case';
import { DeleteCustomerUseCase } from './use-cases/delete-customer.use-case';
import { SearchCustomersUseCase } from './use-cases/search-customers.use-case';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuthUser } from '../../common/decorators/user-auth.decorator';
import { UserEntity } from '../users/entities/user.entity';
import { CustomerMapper } from './mappers/customer.mapper';
import { SearchCustomerMapper } from './mappers/search-customer.mapper';
import {
  ApiCreateCustomer,
  ApiDeleteCustomer,
  ApiFindAllCustomers,
  ApiFindCustomerByUuid,
  ApiUpdateCustomer,
  ApiSearchCustomers,
} from '../../common/decorators/docs/swagger/customers.decorator';
import { QueryDto } from '../../common/dtos/query.dto';
import { IResponse } from '../../common/interfaces/response.interface';
import { ResponseApiMapper } from '../../common/mappers/response-api.mapper';
import { PaginationMapper } from '../../common/mappers/pagination.mapper';
import { CustomerEntity } from './entities/customer.entity';

@Roles('ADMIN', 'OPERATOR')
@Controller('customers')
export class CustomerController {
  constructor(
    private readonly createCustomerUseCase: CreateCustomerUseCase,
    private readonly findAllCustomersUseCase: FindAllCustomersUseCase,
    private readonly findCustomerByUuidUseCase: FindCustomerByUuidUseCase,
    private readonly updateCustomerUseCase: UpdateCustomerUseCase,
    private readonly deleteCustomerUseCase: DeleteCustomerUseCase,
    private readonly searchCustomersUseCase: SearchCustomersUseCase,
  ) {}

  @ApiCreateCustomer()
  @Post()
  async create(
    @Body() createCustomerDto: CreateCustomerDto,
    @AuthUser() currentUser: UserEntity,
  ) {
    const customer = await this.createCustomerUseCase.execute(
      createCustomerDto,
      currentUser,
    );
    return CustomerMapper.toResponse(customer);
  }

  @ApiFindAllCustomers()
  @Get()
  async findAll(
    @Query() queryDto: QueryDto,
    @AuthUser() currentUser: UserEntity,
  ): Promise<IResponse<any>> {
    const { customers, total } =
      await this.findAllCustomersUseCase.executePaginated(
        queryDto,
        currentUser,
      );

    return ResponseApiMapper.toResponse({
      statusCode: HttpStatus.OK,
      message: 'Operação realizada com sucesso!',
      data: {
        items: customers.map((customer: CustomerEntity) =>
          CustomerMapper.toResponse(customer),
        ),
        meta: PaginationMapper.calculateMeta(
          total,
          queryDto.page || 1,
          queryDto.limit || 10,
        ),
        _links: CustomerMapper.toLinksDefault()._links,
      },
    });
  }

  @ApiSearchCustomers()
  @Get('search')
  async search(
    @Query('q') query: string,
    @AuthUser() currentUser: UserEntity,
  ): Promise<IResponse<any>> {
    const customers = await this.searchCustomersUseCase.execute(
      query,
      currentUser,
    );

    return ResponseApiMapper.toResponse({
      statusCode: HttpStatus.OK,
      message: 'Operação realizada com sucesso!',
      data: SearchCustomerMapper.toResponse(customers),
    });
  }

  @ApiFindCustomerByUuid()
  @Get(':uuid')
  async findOne(
    @Param('uuid') uuid: string,
    @AuthUser() currentUser: UserEntity,
  ) {
    const customer = await this.findCustomerByUuidUseCase.execute(
      uuid,
      currentUser,
    );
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
      currentUser,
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
    return this.deleteCustomerUseCase.execute(uuid, currentUser);
  }
}
