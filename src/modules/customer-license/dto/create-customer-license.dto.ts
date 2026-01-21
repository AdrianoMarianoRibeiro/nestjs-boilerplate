import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateCustomerLicenseDto {
  @ApiProperty({
    description: 'Nome do cliente que possui a licença',
    example: 'Empresa XYZ Ltda',
    nullable: false,
  })
  @IsNotEmpty({ message: 'O nome é obrigatório' })
  @IsString({ message: 'O nome deve ser uma string' })
  name: string;

  @ApiProperty({
    description: 'CNPJ ou CPF do cliente',
    example: '12.345.678/0001-90',
    nullable: false,
  })
  @IsNotEmpty({ message: 'O documento é obrigatório' })
  @IsString({ message: 'O documento deve ser uma string' })
  document: string;
}
