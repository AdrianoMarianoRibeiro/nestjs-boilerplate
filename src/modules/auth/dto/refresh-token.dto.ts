import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class RefreshTokenDto {
  @ApiProperty({
    description:
      'Token de atualização (refresh token) para obter um novo token de acesso',
    example:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIwMUpRWFhYIiwibG9naW4iOiJqb2FvLnNpbHZhIiwiaWF0IjoxNzA2NzEyMDAwLCJleHAiOjE3MDczMTY4MDB9.dGVzdC1zaWduYXR1cmU',
    nullable: false,
  })
  @IsNotEmpty({ message: 'O token de atualização é obrigatório' })
  refreshToken: string;
}
