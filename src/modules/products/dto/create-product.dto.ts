import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsUUID,
  Min,
} from 'class-validator';
import { ProductStatusEnum } from '../enums';

export class CreateProductDto {
  @IsNotEmpty({
    message: 'O nome do produto é obrigatório',
  })
  @Transform(({ value }) => value?.trim())
  name: string = '';

  @Transform(({ value }) => Number.parseFloat(value))
  @IsNumber()
  @Min(0)
  salePrice: number = 0;

  @Transform(({ value }) => Number.parseFloat(value))
  @IsNumber()
  @Min(0)
  costPrice: number = 0;

  @IsUUID('all', { message: 'categoryId deve ser um UUID válido' })
  @IsNotEmpty({
    message: 'A categoria é obrigatória',
  })
  @Transform(({ value }) => value?.trim())
  categoryId: string = '';

  @Transform(({ value }) => (value ? Number.parseInt(value, 10) : undefined))
  @IsNumber()
  @Min(0)
  @IsOptional()
  stockQuantity?: number;

  @ApiPropertyOptional({
    description: 'Quantidade mínima em estoque para alerta de estoque baixo',
    minimum: 0,
    default: 0,
  })
  @IsOptional()
  @Transform(({ value }) =>
    value !== undefined ? Number.parseInt(value, 10) : undefined,
  )
  @IsInt()
  @Min(0)
  minStockQuantity?: number;

  @Transform(({ value }) => value?.trim())
  @IsOptional()
  internalCode?: string;

  @Transform(({ value }) => value?.trim())
  @IsOptional()
  barcode?: string;

  @IsOptional()
  @Transform(({ value }) => value?.trim())
  @IsEnum(ProductStatusEnum, {
    message: 'O status deve ser ACTIVE ou INACTIVE',
  })
  status: ProductStatusEnum = ProductStatusEnum.ACTIVE;
}
