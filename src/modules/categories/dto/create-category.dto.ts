import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty({
    description: 'Nome da categoria de produtos',
    example: 'Camisetas',
    nullable: false,
  })
  @IsString()
  @IsNotEmpty()
  name: string;
}
