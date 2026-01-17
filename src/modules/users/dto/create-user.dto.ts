import { IsEnum, IsNotEmpty, MinLength } from 'class-validator';

export enum UserRole {
  ADMIN = 'ADMIN',
  OPERATOR = 'OPERATOR',
}

export class CreateUserDto {
  @IsNotEmpty({
    message: 'O nome é obrigatório',
  })
  name: string;

  @IsNotEmpty({
    message: 'O login é obrigatório',
  })
  login: string;

  @IsNotEmpty({
    message: 'A senha é obrigatória',
  })
  @MinLength(4, {
    message: 'A senha deve ter pelo menos 4 caracteres',
  })
  password: string;

  @IsEnum(UserRole, {
    message: 'O tipo de usuário deve ser ADMIN ou OPERATOR',
  })
  role: UserRole;
}
