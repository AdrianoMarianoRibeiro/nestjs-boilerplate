import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class CreateProductDto {
  @ApiProperty({
    description: 'Nome do produto',
    example: 'Camiseta Polo Masculina',
    nullable: false,
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Preço de venda do produto em reais',
    example: 89.9,
    nullable: false,
  })
  @IsNumber()
  @Min(0)
  salePrice: number;

  @ApiProperty({
    description: 'Preço de custo do produto em reais',
    example: 45.0,
    nullable: false,
  })
  @IsNumber()
  @Min(0)
  costPrice: number;

  @ApiProperty({
    description: 'UUID da categoria a qual o produto pertence',
    example: '01JQXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX',
    nullable: false,
  })
  @IsString()
  @IsNotEmpty()
  categoryId: string;

  @ApiProperty({
    description: 'Quantidade inicial em estoque do produto',
    example: 50,
    nullable: true,
    required: false,
  })
  @IsNumber()
  @Min(0)
  @IsOptional()
  stockQuantity?: number;

  @ApiProperty({
    description: 'Código interno do produto para controle da loja',
    example: 'CAM-POLO-001',
    nullable: true,
    required: false,
  })
  @IsString()
  @IsOptional()
  internalCode?: string;

  @ApiProperty({
    description: 'Código de barras (EAN/UPC) do produto',
    example: '7891234567890',
    nullable: true,
    required: false,
  })
  @IsString()
  @IsOptional()
  barcode?: string;
}
