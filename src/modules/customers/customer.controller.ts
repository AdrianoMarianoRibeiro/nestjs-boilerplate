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
import { HateoasUtil } from '../../common/utils/hateoas.util';

@Controller('customers')
export class CustomerController {
  constructor(
    private readonly createCustomerUseCase: CreateCustomerUseCase,
    private readonly findAllCustomersUseCase: FindAllCustomersUseCase,
    private readonly findCustomerByUuidUseCase: FindCustomerByUuidUseCase,
    private readonly updateCustomerUseCase: UpdateCustomerUseCase,
    private readonly deleteCustomerUseCase: DeleteCustomerUseCase,
  ) {}

  @Post()
  async create(@Body() createCustomerDto: CreateCustomerDto) {
    const customer =
      await this.createCustomerUseCase.execute(createCustomerDto);
    return HateoasUtil.format(customer, [
      { rel: 'self', href: `/customers/${customer.uuid}`, method: 'GET' },
      { rel: 'update', href: `/customers/${customer.uuid}`, method: 'PUT' },
      { rel: 'delete', href: `/customers/${customer.uuid}`, method: 'DELETE' },
    ]);
  }

  @Get()
  async findAll() {
    const customers = await this.findAllCustomersUseCase.execute();
    return HateoasUtil.formatCollection(customers, [
      { rel: 'self', href: '/customers', method: 'GET' },
      { rel: 'create', href: '/customers', method: 'POST' },
    ]);
  }

  @Get(':uuid')
  async findOne(@Param('uuid') uuid: string) {
    const customer = await this.findCustomerByUuidUseCase.execute(uuid);
    return HateoasUtil.format(customer, [
      { rel: 'self', href: `/customers/${customer.uuid}`, method: 'GET' },
      { rel: 'update', href: `/customers/${customer.uuid}`, method: 'PUT' },
      { rel: 'delete', href: `/customers/${customer.uuid}`, method: 'DELETE' },
    ]);
  }

  @Put(':uuid')
  async update(
    @Param('uuid') uuid: string,
    @Body() updateCustomerDto: UpdateCustomerDto,
  ) {
    const customer = await this.updateCustomerUseCase.execute(
      uuid,
      updateCustomerDto,
    );
    return HateoasUtil.format(customer, [
      { rel: 'self', href: `/customers/${customer.uuid}`, method: 'GET' },
      { rel: 'update', href: `/customers/${customer.uuid}`, method: 'PUT' },
      { rel: 'delete', href: `/customers/${customer.uuid}`, method: 'DELETE' },
    ]);
  }

  @Delete(':uuid')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('uuid') uuid: string) {
    return this.deleteCustomerUseCase.execute(uuid);
  }
}
