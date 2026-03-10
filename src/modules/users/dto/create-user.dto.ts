import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsUUID,
  MinLength,
} from 'class-validator';

export enum UserRole {
  ADMIN = 'ADMIN',
  OPERATOR = 'OPERATOR',
}

export class CreateUserDto {
  @ApiProperty({
    description: 'Nome completo do usuário',
    example: 'João Silva',
    nullable: false,
  })
  @IsNotEmpty({
    message: 'O nome é obrigatório',
  })
  name: string;

  @ApiProperty({
    description: 'Login do usuário',
    example: 'joao.silva',
    nullable: false,
  })
  @IsNotEmpty({
    message: 'O login é obrigatório',
  })
  login: string;

  @ApiProperty({
    description: 'Senha do usuário',
    example: 'password123',
    nullable: false,
  })
  @IsNotEmpty({
    message: 'A senha é obrigatória',
  })
  @MinLength(4, {
    message: 'A senha deve ter pelo menos 4 caracteres',
  })
  password: string;

  @ApiProperty({
    description: 'Tipo de usuário (ADMIN ou OPERATOR)',
    example: 'OPERATOR',
    nullable: false,
  })
  @IsEnum(UserRole, {
    message: 'O tipo de usuário deve ser ADMIN ou OPERATOR',
  })
  role: UserRole;
}
