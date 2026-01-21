import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString, Min } from 'class-validator';

export class OpenCashierSessionDto {
  @ApiProperty({
    description: 'UUID do usuário que está abrindo o caixa',
    example: '01JQXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
    nullable: false,
  })
  @IsString()
  @IsNotEmpty()
  userId: string;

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
