import { IsNotEmpty, IsString, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO para query de arquivo
 * Segue Data Transfer Object pattern para validação de entrada
 */
export class GetFileQueryDto {
  @ApiProperty({
    description:
      'Caminho completo do arquivo no storage (ex: products/019c4537-f2c9-7131.png)',
    example: 'products/019c4537-f2c9-7131-8f08-7b929aededd6.png',
    required: true,
  })
  @IsNotEmpty({ message: 'O caminho do arquivo é obrigatório' })
  @IsString({ message: 'O caminho do arquivo deve ser uma string' })
  @Matches(/^[a-zA-Z0-9/_.-]+$/, {
    message: 'O caminho do arquivo contém caracteres inválidos',
  })
  path!: string;
}
