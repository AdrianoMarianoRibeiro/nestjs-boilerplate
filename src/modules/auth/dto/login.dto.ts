import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class LoginDto {
  @ApiProperty({
    description: 'Login do usuário para autenticação no sistema',
    example: 'joao.silva',
    nullable: false,
  })
  @IsNotEmpty({
    message: 'O login é obrigatório',
  })
  login: string;

  @ApiProperty({
    description: 'Senha do usuário para autenticação',
    example: 'password123',
    nullable: false,
  })
  @IsNotEmpty({
    message: 'A senha é obrigatória',
  })
  password: string;
}
