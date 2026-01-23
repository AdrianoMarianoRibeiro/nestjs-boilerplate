import { HttpStatus, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserEntity } from '../../users/entities/user.entity';
import { UserRepository } from '../../users/repositories/user.repository';

@Injectable()
export class ValidateUserUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(login: string, pass: string): Promise<UserEntity> {
    const user = await this.userRepository.findByLogin(login);
    if (user && user.password) {
      if (!user.isActive) {
        throw new CustomException({
          message: 'Atenção!',
          statusCode: HttpStatus.UNAUTHORIZED,
          data: 'Usuário inativo. Entre em contato com o administrador.',
        });
      }

      const isMatch = await bcrypt.compare(pass, user.password);

      if (isMatch) {
        const { password: _, ...result } = user;
        return result as UserEntity;
      }
    }
    throw new CustomException({
      message: 'Atenção!',
      statusCode: HttpStatus.UNAUTHORIZED,
      data: 'Credenciais inválidas',
    });
  }
}
