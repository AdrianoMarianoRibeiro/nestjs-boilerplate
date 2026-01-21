import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, Min } from 'class-validator';

export class CloseCashierSessionDto {
  @ApiProperty({
    description:
      'Saldo final do caixa em reais (valor contabilizado ao fechar o caixa)',
    example: 1250.5,
    nullable: false,
  })
  @IsNumber()
  @Min(0)
  closingBalance: number;
}
