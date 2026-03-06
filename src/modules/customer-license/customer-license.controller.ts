import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import {
  ApiCreateCustomerLicense,
  ApiDeleteCustomerLicense,
  ApiFindCustomerLicenseByUuid,
  ApiFindMyLicenses,
  ApiUpdateCustomerLicense,
} from '../../common/decorators/docs/swagger/customer-license.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuthUser } from '../../common/decorators/user-auth.decorator';
import { UserEntity } from '../users/entities/user.entity';
import { CreateCustomerLicenseDto } from './dto/create-customer-license.dto';
import { UpdateCustomerLicenseDto } from './dto/update-customer-license.dto';
import { CustomerLicenseMapper } from './mappers/customer-license.mapper';
import { ResponseApiMapper } from '../../common/mappers';
import { CreateCustomerLicenseUseCase } from './use-cases/create-customer-license.use-case';
import { DeleteCustomerLicenseUseCase } from './use-cases/delete-customer-license.use-case';
import { FindCustomerLicenseByUuidUseCase } from './use-cases/find-customer-license-by-uuid.use-case';
import { FindMyLicensesUseCase } from './use-cases/find-my-licenses.use-case';
import { UpdateCustomerLicenseUseCase } from './use-cases/update-customer-license.use-case';

@Roles('ADMIN')
@Controller('customer-licenses')
export class CustomerLicenseController {
  constructor(
    private readonly createCustomerLicenseUseCase: CreateCustomerLicenseUseCase,
    private readonly findCustomerLicenseByUuidUseCase: FindCustomerLicenseByUuidUseCase,
    private readonly findMyLicensesUseCase: FindMyLicensesUseCase,
    private readonly updateCustomerLicenseUseCase: UpdateCustomerLicenseUseCase,
    private readonly deleteCustomerLicenseUseCase: DeleteCustomerLicenseUseCase,
  ) {}

  @ApiFindMyLicenses()
  @Get('me')
  async findMyLicenses(@AuthUser() currentUser: UserEntity) {
    const licenses = await this.findMyLicensesUseCase.execute(currentUser);
    return ResponseApiMapper.toResponse({
      statusCode: HttpStatus.OK,
      message: 'Operação realizada com sucesso!',
      data: {
        items: licenses.map((license) =>
          CustomerLicenseMapper.toResponse(license),
        ),
        _links: CustomerLicenseMapper.toLinksDefault()._links,
      },
    });
  }

  @ApiCreateCustomerLicense()
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createCustomerLicenseDto: CreateCustomerLicenseDto,
    @AuthUser() currentUser: UserEntity,
  ) {
    const customerLicense = await this.createCustomerLicenseUseCase.execute(
      createCustomerLicenseDto,
      currentUser,
    );
    return CustomerLicenseMapper.toResponse(customerLicense);
  }

  @ApiFindCustomerLicenseByUuid()
  @Get(':uuid')
  async findOne(
    @Param('uuid') uuid: string,
    @AuthUser() currentUser: UserEntity,
  ) {
    const customerLicense = await this.findCustomerLicenseByUuidUseCase.execute(
      uuid,
      currentUser,
    );
    return CustomerLicenseMapper.toResponse(customerLicense);
  }

  @ApiUpdateCustomerLicense()
  @Put(':uuid')
  async update(
    @Param('uuid') uuid: string,
    @Body() updateCustomerLicenseDto: UpdateCustomerLicenseDto,
    @AuthUser() currentUser: UserEntity,
  ) {
    const customerLicense = await this.updateCustomerLicenseUseCase.execute(
      uuid,
      updateCustomerLicenseDto,
      currentUser,
    );
    return CustomerLicenseMapper.toResponse(customerLicense);
  }

  @ApiDeleteCustomerLicense()
  @Delete(':uuid')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('uuid') uuid: string,
    @AuthUser() currentUser: UserEntity,
  ) {
    return this.deleteCustomerLicenseUseCase.execute(uuid, currentUser);
  }
}
