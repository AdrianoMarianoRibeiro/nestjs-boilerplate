import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsIn, IsOptional, IsString } from 'class-validator';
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

  @ApiPropertyOptional({
    description:
      'Data inicial de criação da dívida (fiado) no formato YYYY-MM-DD. Se não informado, não filtra pela data inicial.',
    example: '2026-03-01',
  })
  @IsOptional()
  @IsDateString(
    {},
    { message: 'startDate deve estar no formato ISO (YYYY-MM-DD)' },
  )
  startDate?: string;

  @ApiPropertyOptional({
    description:
      'Data final de criação da dívida (fiado) no formato YYYY-MM-DD. Se não informado, não filtra pela data final.',
    example: '2026-03-31',
  })
  @IsOptional()
  @IsDateString(
    {},
    { message: 'endDate deve estar no formato ISO (YYYY-MM-DD)' },
  )
  endDate?: string;

  @ApiPropertyOptional({
    description:
      'Nome do cliente para filtrar as contas a receber de um único cliente (busca por parte do nome, case-insensitive).',
    example: 'Eduarda',
  })
  @IsOptional()
  @IsString({ message: 'customerName deve ser uma string' })
  customerName?: string;
}
