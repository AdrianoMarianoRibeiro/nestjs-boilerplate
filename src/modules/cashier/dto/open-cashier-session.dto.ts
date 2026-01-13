import { IsNotEmpty, IsNumber, IsString, Min } from 'class-validator';

export class OpenCashierSessionDto {
  @IsString()
  @IsNotEmpty()
  userId: string;

  @IsNumber()
  @Min(0)
  openingBalance: number;
}
