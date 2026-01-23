import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString, IsUUID, Min } from 'class-validator';

export class ActivateLicenseDto {
  @ApiProperty({
    description: 'Chave de ativação da licença',
    example: 'XXXX-XXXX-XXXX-XXXX-XXXX',
    nullable: false,
  })
  @IsString()
  @IsNotEmpty()
  key: string;

  @ApiProperty({
    description:
      'Número de dias de validade da licença (mínimo: 1 dia, ex: 30, 90, 365)',
    example: 365,
    nullable: false,
  })
  @IsNumber()
  @Min(1)
  validityInDays: number;

  @ApiProperty({
    description: 'UUID do CustomerLicense ao qual esta licença será vinculada',
    example: '018d39c4-4e24-7f3a-9c1e-5b6d7e8f9a0b',
    nullable: false,
  })
  @IsUUID('all', { message: 'customerLicenseId deve ser um UUID válido' })
  @IsNotEmpty()
  customerLicenseId: string;
}
