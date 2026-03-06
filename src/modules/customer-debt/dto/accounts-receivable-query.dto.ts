import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';
import { QueryDto } from '../../../common/dtos/query.dto';

export type CustomerDebtStatus = 'PENDING' | 'PARTIALLY_PAID' | 'PAID';

export class AccountsReceivableQueryDto extends QueryDto {
  @ApiPropertyOptional({
    description:
      'Filtrar por status da dívida. Se não informado, retorna todos. Valores possíveis: PENDING, PARTIALLY_PAID, PAID',
    enum: ['PENDING', 'PARTIALLY_PAID', 'PAID'],
  })
  @IsOptional()
  @IsIn(['PENDING', 'PARTIALLY_PAID', 'PAID'])
  status?: CustomerDebtStatus;
}
