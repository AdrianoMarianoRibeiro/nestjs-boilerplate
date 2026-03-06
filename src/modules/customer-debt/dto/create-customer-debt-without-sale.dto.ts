import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
} from 'class-validator';

export class CreateCustomerDebtWithoutSaleDto {
  @ApiProperty({
    description: 'UUID do cliente',
    example: '019bc145-4f13-7291-bedd-5dd3bbafc29e',
  })
  @IsNotEmpty({ message: 'O cliente é obrigatório' })
  @IsUUID('all', { message: 'O UUID do cliente deve ser válido' })
  customerUuid: string;

  @ApiPropertyOptional({
    description: 'Descrição da dívida (ex: compra no fiado)',
    example: 'Compra no fiado',
    maxLength: 512,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Valor total da dívida',
    example: 500,
    minimum: 0.01,
  })
  @IsNotEmpty({ message: 'O valor total é obrigatório' })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01, { message: 'O valor total deve ser maior que zero' })
  totalAmount: number;

  @ApiProperty({
    description: 'Número de parcelas',
    example: 3,
    minimum: 1,
    maximum: 120,
  })
  @IsNotEmpty({ message: 'O número de parcelas é obrigatório' })
  @IsInt()
  @Min(1, { message: 'Deve haver ao menos uma parcela' })
  @Max(120, { message: 'Máximo de 120 parcelas' })
  installmentsCount: number;

  @ApiProperty({
    description:
      'Dia do mês em que cada parcela vence (1 a 31). As parcelas vencem nesse dia em cada mês consecutivo.',
    example: 5,
    minimum: 1,
    maximum: 31,
  })
  @IsNotEmpty({ message: 'O dia de cobrança é obrigatório' })
  @IsInt()
  @Min(1, { message: 'Dia de cobrança deve ser entre 1 e 31' })
  @Max(31, { message: 'Dia de cobrança deve ser entre 1 e 31' })
  chargeDay: number;
}
