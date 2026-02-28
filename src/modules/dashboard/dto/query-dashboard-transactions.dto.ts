import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDateString,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import type { DashboardTransactionType } from '../entities/dashboard-transaction.entity';

const VALID_TRANSACTION_TYPES: DashboardTransactionType[] = [
  'SALE_CREATED',
  'SALE_CANCELED',
  'STOCK_IN',
  'STOCK_OUT',
  'DEBT_PAYMENT',
  'CASHIER_OPENED',
  'CASHIER_CLOSED',
];

export class QueryDashboardTransactionsDto {
  @ApiPropertyOptional({
    description: 'Número da página',
    default: 1,
    minimum: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    description: 'Quantidade de itens por página',
    default: 10,
    minimum: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 10;

  @ApiPropertyOptional({
    description: 'Filtrar por tipo de transação',
    enum: VALID_TRANSACTION_TYPES,
  })
  @IsOptional()
  @IsString()
  @IsIn(VALID_TRANSACTION_TYPES)
  type?: DashboardTransactionType;

  @ApiPropertyOptional({
    description: 'Data de início (formato ISO 8601: YYYY-MM-DD)',
    example: '2026-01-01',
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({
    description: 'Data de fim (formato ISO 8601: YYYY-MM-DD)',
    example: '2026-01-31',
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}
