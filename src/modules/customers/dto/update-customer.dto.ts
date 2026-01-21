import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class UpdateCustomerDto {
  @ApiProperty({
    description: 'Nome completo do cliente',
    example: 'Maria Santos Silva',
    nullable: true,
    required: false,
  })
  @IsString()
  @IsOptional()
  name?: string;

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
}
