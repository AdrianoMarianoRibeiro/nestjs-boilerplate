import { IsNotEmpty, IsString, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO para listagem de arquivos em uma pasta
 * Segue Data Transfer Object pattern
 */
export class ListFilesQueryDto {
  @ApiProperty({
    description: 'Caminho da pasta para listar arquivos (ex: products/)',
    example: 'products/',
    required: true,
  })
  @IsNotEmpty({ message: 'O caminho da pasta é obrigatório' })
  @IsString({ message: 'O caminho da pasta deve ser uma string' })
  @Matches(/^[a-zA-Z0-9/_-]+\/$/, {
    message:
      'O caminho da pasta deve terminar com / e conter apenas caracteres válidos',
  })
  folderPath!: string;
}
