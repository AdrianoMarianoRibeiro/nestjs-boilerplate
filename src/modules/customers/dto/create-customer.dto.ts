import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateCustomerDto {
  @ApiProperty({
    description: 'Nome completo do cliente',
    example: 'Maria Santos',
    nullable: false,
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Número de telefone do cliente',
    example: '(11) 98765-4321',
    nullable: true,
    required: false,
  })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({
    description: 'CPF do cliente (somente números ou com formatação)',
    example: '123.456.789-00',
    nullable: true,
    required: false,
  })
  @IsString()
  @IsOptional()
  cpf?: string;

  @ApiProperty({
    description: 'Endereço completo do cliente',
    example: 'Rua das Flores, 123 - Centro - São Paulo/SP',
    nullable: true,
    required: false,
  })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiProperty({
    description:
      'UUID da licença do cliente (CustomerLicense) ao qual este cliente está vinculado',
    example: '01JQXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
    nullable: false,
  })
  @IsString()
  @IsNotEmpty()
  customerLicenseId: string;
}
