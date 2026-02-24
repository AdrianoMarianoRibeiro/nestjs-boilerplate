import { HttpStatus, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { UserRepository } from '../../users/repositories/user.repository';
import { ILoginResult } from '../interfaces';
import { LoginUseCase } from './login.use-case';

@Injectable()
export class RefreshTokenUseCase {
  constructor(
    private readonly jwtService: JwtService,
    private readonly userRepository: UserRepository,
    private readonly loginUseCase: LoginUseCase,
  ) {}

  async execute(token: string): Promise<ILoginResult> {
    try {
      const payload = this.jwtService.verify<{ sub: string }>(token);
      const user = await this.userRepository.findByUuid(payload.sub);
      if (!user) {
        throw new CustomException({
          message: 'Atenção!',
          statusCode: HttpStatus.UNAUTHORIZED,
          data: 'Usuário não encontrado',
        });
      }
      return this.loginUseCase.execute(user);
    } catch (error) {
      if (error instanceof CustomException) {
        throw error;
      }
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.UNAUTHORIZED,
        data: 'Token de atualização inválido',
      });
    }
  }
}
