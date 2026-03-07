import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsIn, IsOptional } from 'class-validator';
import { QueryDto } from '../../../common/dtos/query.dto';

export class QuerySalesReportDto extends QueryDto {
  @ApiPropertyOptional({
    description: 'Data de início do período (YYYY-MM-DD)',
    example: '2026-01-01',
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({
    description: 'Data de fim do período (YYYY-MM-DD)',
    example: '2026-01-31',
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({
    description: 'Filtrar por UUID do vendedor/operador',
  })
  @IsOptional()
  userUuid?: string;

  @ApiPropertyOptional({
    description: 'Filtrar por método de pagamento',
    enum: ['CASH', 'CREDIT_CARD', 'DEBIT_CARD', 'PIX', 'TERM'],
  })
  @IsOptional()
  @IsIn(['CASH', 'CREDIT_CARD', 'DEBIT_CARD', 'PIX', 'TERM'])
  paymentMethod?: string;
}
