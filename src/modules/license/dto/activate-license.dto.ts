import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString, Min } from 'class-validator';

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
    example: '01JQXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
    nullable: false,
  })
  @IsString()
  @IsNotEmpty()
  customerLicenseId: string;
}
