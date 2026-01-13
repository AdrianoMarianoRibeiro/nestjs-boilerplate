import { IsNumber, Min } from 'class-validator';

export class CloseCashierSessionDto {
  @IsNumber()
  @Min(0)
  closingBalance: number;
}
