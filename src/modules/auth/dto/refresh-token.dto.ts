import { IsNotEmpty } from 'class-validator';

export class RefreshTokenDto {
  @IsNotEmpty({ message: 'O token de atualização é obrigatório' })
  refreshToken: string;
}
