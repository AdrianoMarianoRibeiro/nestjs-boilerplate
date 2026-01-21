import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class UpdateCustomerLicenseDto {
  @ApiProperty({
    description: 'Nome do cliente que possui a licença',
    example: 'Empresa XYZ Ltda',
    nullable: true,
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'O nome deve ser uma string' })
  name?: string;

  @ApiProperty({
    description: 'CNPJ ou CPF do cliente',
    example: '12.345.678/0001-90',
    nullable: true,
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'O documento deve ser uma string' })
  document?: string;
}
