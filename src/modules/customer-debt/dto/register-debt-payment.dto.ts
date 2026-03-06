import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, Min } from 'class-validator';

export class RegisterDebtPaymentDto {
  @ApiProperty({
    description:
      'Valor do pagamento. Pode ser total (igual ao valor restante) ou parcial (menor que o valor restante).',
    example: 800,
    minimum: 0.01,
  })
  @IsNotEmpty({ message: 'O valor do pagamento é obrigatório' })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01, { message: 'O valor do pagamento deve ser maior que zero' })
  amount: number;
}
