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

  @ApiProperty({
    description:
      'UUIDs das licenças de cliente em que o usuário será incluído (ao menos uma)',
    example: ['01234567-89ab-7def-0123-456789abcdef'],
    type: [String],
    nullable: false,
  })
  @IsArray({ message: 'Informe ao menos uma licença' })
  @ArrayMinSize(1, {
    message: 'O usuário deve ser vinculado a ao menos uma licença',
  })
  @IsUUID('all', {
    each: true,
    message: 'Cada licença deve ser um UUID válido',
  })
  customerLicenseUuids: string[];
}
