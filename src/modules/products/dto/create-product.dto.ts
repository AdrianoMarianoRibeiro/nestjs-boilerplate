import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @Transform(({ value }) => parseFloat(value))
  @IsNumber()
  @Min(0)
  salePrice: number;

  @Transform(({ value }) => parseFloat(value))
  @IsNumber()
  @Min(0)
  costPrice: number;

  @IsUUID('all', { message: 'categoryId deve ser um UUID válido' })
  @IsNotEmpty()
  categoryId: string;

  @Transform(({ value }) => (value ? parseInt(value, 10) : undefined))
  @IsNumber()
  @Min(0)
  @IsOptional()
  stockQuantity?: number;

  @IsString()
  @IsOptional()
  internalCode?: string;

  @IsString()
  @IsOptional()
  barcode?: string;
}
