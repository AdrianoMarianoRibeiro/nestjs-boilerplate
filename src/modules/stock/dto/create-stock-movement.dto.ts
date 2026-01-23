import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';

export enum StockMovementType {
  IN = 'IN',
  OUT = 'OUT',
}

export class CreateStockMovementDto {
  @ApiProperty({
    description: 'UUID do produto para o qual a movimentação será registrada',
    example: '018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b',
    nullable: false,
  })
  @IsUUID('all', { message: 'productId deve ser um UUID válido' })
  @IsNotEmpty()
  productId: string;

  @ApiProperty({
    description:
      'Tipo de movimentação de estoque (IN para entrada, OUT para saída)',
    example: 'IN',
    enum: StockMovementType,
    nullable: false,
  })
  @IsEnum(StockMovementType)
  type: StockMovementType;

  @ApiProperty({
    description: 'Quantidade de unidades movimentadas (mínimo: 1)',
    example: 10,
    nullable: false,
  })
  @IsNumber()
  @Min(1)
  quantity: number;

  @ApiProperty({
    description:
      'Motivo ou observação sobre a movimentação (ex: compra, venda, ajuste, devolução)',
    example: 'Compra de fornecedor',
    nullable: true,
    required: false,
  })
  @IsString()
  @IsOptional()
  reason?: string;
}
