import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, Min } from 'class-validator';

export class OpenCashierSessionDto {
  @ApiProperty({
    description:
      'Saldo inicial do caixa em reais (valor disponível ao abrir o caixa)',
    example: 100.0,
    nullable: false,
  })
  @IsNumber()
  @Min(0)
  openingBalance: number;
}
