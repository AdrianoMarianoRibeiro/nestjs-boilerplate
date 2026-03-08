import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsIn, IsOptional } from 'class-validator';

export class QueryReceivablesByDueDateDto {
  @ApiPropertyOptional({
    description: 'Data de início do vencimento (YYYY-MM-DD)',
    example: '2026-01-01',
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({
    description: 'Data de fim do vencimento (YYYY-MM-DD)',
    example: '2026-01-31',
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({
    description: 'Filtrar por status da parcela',
    enum: ['PENDING', 'OVERDUE', 'PAID'],
  })
  @IsOptional()
  @IsIn(['PENDING', 'OVERDUE', 'PAID'])
  status?: 'PENDING' | 'OVERDUE' | 'PAID';
}
