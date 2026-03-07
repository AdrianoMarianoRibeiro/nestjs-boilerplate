import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';
import { QueryDto } from '../../../common/dtos/query.dto';

export type CustomerDebtStatus = 'PENDING' | 'PARTIAL' | 'PAID';

export class AccountsReceivableQueryDto extends QueryDto {
  @ApiPropertyOptional({
    description:
      'Filtrar por status da dívida. Se não informado, retorna todos. Valores possíveis: PENDING, PARTIAL, PAID',
    enum: ['PENDING', 'PARTIAL', 'PAID'],
  })
  @IsOptional()
  @IsIn(['PENDING', 'PARTIAL', 'PAID'])
  status?: CustomerDebtStatus;
}
