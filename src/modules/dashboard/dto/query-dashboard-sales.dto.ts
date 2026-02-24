import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional } from 'class-validator';
import { QueryDto } from '../../../common/dtos/query.dto';

export class QueryDashboardSalesDto extends QueryDto {
  @ApiPropertyOptional({
    description:
      'Data de início do período (formato ISO 8601: YYYY-MM-DD). Se não informado, não aplica limite inferior.',
    example: '2026-01-01',
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({
    description:
      'Data de fim do período (formato ISO 8601: YYYY-MM-DD). Se não informado, não aplica limite superior.',
    example: '2026-01-31',
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}
