import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsUUID,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export enum PaymentMethod {
  CASH = 'CASH',
  CREDIT_CARD = 'CREDIT_CARD',
  DEBIT_CARD = 'DEBIT_CARD',
  PIX = 'PIX',
  TERM = 'TERM',
}

export class CreateSaleItemDto {
  @ApiProperty({
    description: 'UUID do produto a ser vendido',
    example: '018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b',
    nullable: false,
  })
  @IsUUID('all', { message: 'productId deve ser um UUID válido' })
  @IsNotEmpty()
  productId: string;

  @ApiProperty({
    description: 'Quantidade de unidades do produto a ser vendida (mínimo: 1)',
    example: 2,
    nullable: false,
  })
  @IsNumber()
  @Min(1)
  quantity: number;
}

export class CreateSalePaymentDto {
  @ApiProperty({
    description:
      'Método de pagamento utilizado (CASH, CREDIT_CARD, DEBIT_CARD, PIX, TERM)',
    example: 'PIX',
    enum: PaymentMethod,
    nullable: false,
  })
  @IsEnum(PaymentMethod)
  method: PaymentMethod;

  @ApiProperty({
    description: 'Valor pago em reais (mínimo: 0.01)',
    example: 179.8,
    nullable: false,
  })
  @IsNumber()
  @Min(0.01)
  amount: number;

  @ApiProperty({
    description:
      'Número de parcelas para pagamento com cartão de crédito (mínimo: 1)',
    example: 3,
    nullable: true,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  @Min(1)
  installments?: number;
}

export class CreateSaleDto {
  @ApiProperty({
    description: 'UUID do cliente que está realizando a compra (opcional)',
    example: '018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b',
    nullable: true,
    required: false,
  })
  @IsOptional()
  @ValidateIf((o) => o.customerId !== undefined && o.customerId?.trim() !== '')
  @IsUUID('all', { message: 'customerId deve ser um UUID válido' })
  customerId?: string;

  @ApiProperty({
    description: 'Lista de itens (produtos) da venda',
    type: [CreateSaleItemDto],
    example: [
      {
        productId: '01JQXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
        quantity: 2,
      },
      {
        productId: '01JQYYY-YYYY-YYYY-YYYY-YYYYYYYYYYYY',
        quantity: 1,
      },
    ],
    nullable: false,
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateSaleItemDto)
  items: CreateSaleItemDto[];

  @ApiProperty({
    description:
      'Lista de formas de pagamento utilizadas na venda (pode ter múltiplas formas)',
    type: [CreateSalePaymentDto],
    example: [
      {
        method: 'PIX',
        amount: 100,
      },
      {
        method: 'CREDIT_CARD',
        amount: 79.8,
        installments: 2,
      },
    ],
    nullable: false,
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateSalePaymentDto)
  payments: CreateSalePaymentDto[];

  @ApiProperty({
    description: 'Desconto total da venda (opcional)',
    example: 10,
    nullable: true,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  @Min(0)
  discount?: number;
}
