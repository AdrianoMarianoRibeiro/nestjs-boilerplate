import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString, IsUUID, Min } from 'class-validator';

export class OpenCashierSessionDto {
  @ApiProperty({
    description: 'UUID do usuário que está abrindo o caixa',
    example: '018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b',
    nullable: false,
  })
  @IsUUID('all', { message: 'userId deve ser um UUID válido' })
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
