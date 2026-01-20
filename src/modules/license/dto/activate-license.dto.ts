import { IsNotEmpty, IsNumber, IsString, Min } from 'class-validator';

export class ActivateLicenseDto {
  @IsString()
  @IsNotEmpty()
  key: string;

  @IsNumber()
  @Min(1)
  validityInDays: number;

  @IsString()
  @IsNotEmpty()
  customerLicenseId: string;
}
