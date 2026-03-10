import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsUUID, Min } from 'class-validator';

export class RegisterPaymentForCustomerDto {
  @ApiProperty({
    description:
      'UUID do cliente. O valor será aplicado às dívidas desse cliente (uma ou várias), na ordem das dívidas mais antigas primeiro.',
    example: '019cc4cf-d1ef-7281-a543-7dae4c7b16d6',
  })
  @IsUUID('all', { message: 'customerUuid deve ser um UUID válido' })
  @IsNotEmpty({ message: 'customerUuid é obrigatório' })
  customerUuid: string;

  @ApiProperty({
    description:
      'Valor do pagamento. Será aplicado às dívidas do cliente em ordem (pode quitar 1 ou N dívidas até o valor acabar).',
    example: 500,
    minimum: 0.01,
  })
  @IsNotEmpty({ message: 'O valor do pagamento é obrigatório' })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01, { message: 'O valor do pagamento deve ser maior que zero' })
  amount: number;
}
