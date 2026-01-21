import { Controller, Post, Body, Param, Get, HttpStatus } from '@nestjs/common';
import { OpenCashierUseCase } from './use-cases/open-cashier.use-case';
import { CloseCashierUseCase } from './use-cases/close-cashier.use-case';
import { OpenCashierSessionDto } from './dto/open-cashier-session.dto';
import { CloseCashierSessionDto } from './dto/close-cashier-session.dto';
import { CashierRepository } from './repositories/cashier.repository';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuthUser } from '../../common/decorators/user-auth.decorator';
import { UserEntity } from '../users/entities/user.entity';
import { CashierMapper } from './mappers/cashier.mapper';
import { CustomException } from '../../common/exceptions/custom.exception';
import {
  ApiCloseCashier,
  ApiFindCashierSessionByUuid,
  ApiOpenCashier,
} from '../../common/decorators/docs/swagger/cashier.decorator';

@Roles('ADMIN', 'OPERATOR')
@Controller('cashier')
export class CashierController {
  constructor(
    private readonly openCashierUseCase: OpenCashierUseCase,
    private readonly closeCashierUseCase: CloseCashierUseCase,
    private readonly cashierRepository: CashierRepository,
  ) {}

  @ApiOpenCashier()
  @Post('open')
  async open(
    @Body() openCashierSessionDto: OpenCashierSessionDto,
    @AuthUser() currentUser: UserEntity,
  ) {
    const session = await this.openCashierUseCase.execute(
      openCashierSessionDto,
      currentUser,
    );
    return CashierMapper.toResponse(session);
  }

  @ApiCloseCashier()
  @Post(':uuid/close')
  async close(
    @Param('uuid') uuid: string,
    @Body() closeCashierSessionDto: CloseCashierSessionDto,
    @AuthUser() currentUser: UserEntity,
  ) {
    const session = await this.closeCashierUseCase.execute(
      uuid,
      closeCashierSessionDto,
      currentUser,
    );
    return CashierMapper.toResponse(session);
  }

  @ApiFindCashierSessionByUuid()
  @Get('session/:uuid')
  async findOne(
    @Param('uuid') uuid: string,
    @AuthUser() currentUser: UserEntity,
  ) {
    if (!currentUser.customerLicenseId) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }
    const session = await this.cashierRepository.findByUuid(
      uuid,
      currentUser.customerLicenseId,
    );
    if (!session) return null;
    return CashierMapper.toResponse(session);
  }
}
