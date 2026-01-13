import { Controller, Post, Body, Param, Get } from '@nestjs/common';
import { OpenCashierUseCase } from './use-cases/open-cashier.use-case';
import { CloseCashierUseCase } from './use-cases/close-cashier.use-case';
import { OpenCashierSessionDto } from './dto/open-cashier-session.dto';
import { CloseCashierSessionDto } from './dto/close-cashier-session.dto';
import { CashierRepository } from './repositories/cashier.repository';
import { HateoasUtil } from '../../common/utils/hateoas.util';

@Controller('cashier')
export class CashierController {
  constructor(
    private readonly openCashierUseCase: OpenCashierUseCase,
    private readonly closeCashierUseCase: CloseCashierUseCase,
    private readonly cashierRepository: CashierRepository,
  ) {}

  @Post('open')
  async open(@Body() dto: OpenCashierSessionDto) {
    const session = await this.openCashierUseCase.execute(dto);
    return HateoasUtil.format(session, [
      { rel: 'self', method: 'GET', href: `/cashier/session/${session.uuid}` },
      { rel: 'close', method: 'POST', href: `/cashier/${session.uuid}/close` },
    ]);
  }

  @Post(':uuid/close')
  async close(
    @Param('uuid') uuid: string,
    @Body() dto: CloseCashierSessionDto,
  ) {
    const session = await this.closeCashierUseCase.execute(uuid, dto);
    return HateoasUtil.format(session, [
      { rel: 'self', method: 'GET', href: `/cashier/session/${session.uuid}` },
    ]);
  }

  @Get('active/:userUuid')
  async findActive(@Param('userUuid') userUuid: string) {
    const session = await this.cashierRepository.findActiveSession(userUuid);
    if (!session) return null;
    return HateoasUtil.format(session, [
      { rel: 'self', method: 'GET', href: `/cashier/session/${session.uuid}` },
      { rel: 'close', method: 'POST', href: `/cashier/${session.uuid}/close` },
    ]);
  }

  @Get('session/:uuid')
  async findOne(@Param('uuid') uuid: string) {
    const session = await this.cashierRepository.findByUuid(uuid);
    if (!session) return null;
    return HateoasUtil.format(session, [
      { rel: 'self', method: 'GET', href: `/cashier/session/${session.uuid}` },
    ]);
  }
}
