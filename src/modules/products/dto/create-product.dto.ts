import { Transform } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsOptional, IsUUID, Min } from 'class-validator';

export class CreateProductDto {
  @IsNotEmpty({
    message: 'O nome do produto é obrigatório',
  })
  @Transform(({ value }) => value?.trim())
  name: string = '';

  @Transform(({ value }) => parseFloat(value))
  @IsNumber()
  @Min(0)
  salePrice: number = 0;

  @Transform(({ value }) => parseFloat(value))
  @IsNumber()
  @Min(0)
  costPrice: number = 0;

  @IsUUID('all', { message: 'categoryId deve ser um UUID válido' })
  @IsNotEmpty({
    message: 'A categoria é obrigatória',
  })
  @Transform(({ value }) => value?.trim())
  categoryId: string = '';

  @Transform(({ value }) => (value ? parseInt(value, 10) : undefined))
  @IsNumber()
  @Min(0)
  @IsOptional()
  stockQuantity?: number;

  @Transform(({ value }) => value?.trim())
  @IsOptional()
  internalCode?: string;

  @Transform(({ value }) => value?.trim())
  @IsOptional()
  barcode?: string;
}
