import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiCashierSessionSummary,
  ApiCloseCashier,
  ApiFindAllCashierSessions,
  ApiFindCashierSessionByUuid,
  ApiOpenCashier,
} from '../../common/decorators/docs/swagger/cashier.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuthUser } from '../../common/decorators/user-auth.decorator';
import { QueryDto } from '../../common/dtos/query.dto';
import { IResponse } from '../../common/interfaces/response.interface';
import { PaginationMapper } from '../../common/mappers/pagination.mapper';
import { ResponseApiMapper } from '../../common/mappers/response-api.mapper';
import { UserEntity } from '../users/entities/user.entity';
import { OpenCashierSessionDto } from './dto/open-cashier-session.dto';
import { CashierSessionEntity } from './entities/cashier-session.entity';
import { CashierMapper } from './mappers/cashier.mapper';
import { CashierSessionSummaryUseCase } from './use-cases/cashier-session-summary.use-case';
import { CloseCashierUseCase } from './use-cases/close-cashier.use-case';
import { FindAllCashierSessionsUseCase } from './use-cases/find-all-cashier-sessions.use-case';
import { FindCashierSessionByUuidUseCase } from './use-cases/find-cashier-session-by-uuid.use-case';
import { OpenCashierUseCase } from './use-cases/open-cashier.use-case';

@Roles('ADMIN', 'OPERATOR')
@Controller('cashier')
export class CashierController {
  constructor(
    private readonly openCashierUseCase: OpenCashierUseCase,
    private readonly closeCashierUseCase: CloseCashierUseCase,
    private readonly findCashierSessionByUuidUseCase: FindCashierSessionByUuidUseCase,
    private readonly findAllCashierSessionsUseCase: FindAllCashierSessionsUseCase,
    private readonly cashierSessionSummaryUseCase: CashierSessionSummaryUseCase,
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
    @AuthUser() currentUser: UserEntity,
  ) {
    const session = await this.closeCashierUseCase.execute(uuid, currentUser);
    return CashierMapper.toResponse(session);
  }

  @ApiFindAllCashierSessions()
  @Get('sessions')
  async findAll(
    @Query() queryDto: QueryDto,
    @AuthUser() currentUser: UserEntity,
  ): Promise<IResponse<any>> {
    const { sessions, total } =
      await this.findAllCashierSessionsUseCase.executePaginated(
        queryDto,
        currentUser,
      );

    return ResponseApiMapper.toResponse({
      statusCode: HttpStatus.OK,
      message: 'Operação realizada com sucesso!',
      data: {
        items: sessions.map((session: CashierSessionEntity) =>
          CashierMapper.toResponse(session),
        ),
        meta: PaginationMapper.calculateMeta(
          total,
          queryDto.page || 1,
          queryDto.limit || 10,
        ),
        _links: CashierMapper.toLinksDefault()._links,
      },
    });
  }

  @ApiFindCashierSessionByUuid()
  @Get('session/:uuid')
  async findOne(
    @Param('uuid') uuid: string,
    @AuthUser() currentUser: UserEntity,
  ) {
    const session = await this.findCashierSessionByUuidUseCase.execute(
      uuid,
      currentUser,
    );
    return CashierMapper.toResponse(session);
  }

  @ApiCashierSessionSummary()
  @Get('session/:uuid/summary')
  async summary(
    @Param('uuid') uuid: string,
    @AuthUser() currentUser: UserEntity,
  ) {
    const summary = await this.cashierSessionSummaryUseCase.execute(
      uuid,
      currentUser,
    );
    return CashierMapper.toSummaryResponse(summary);
  }
}
