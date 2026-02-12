import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsUUID } from 'class-validator';

export class PayInstallmentDto {
  @ApiProperty({
    description: 'UUID da parcela a ser paga',
    example: '018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b',
    nullable: false,
  })
  @IsUUID('all', { message: 'installmentUuid deve ser um UUID válido' })
  @IsNotEmpty()
  installmentUuid: string;
}
