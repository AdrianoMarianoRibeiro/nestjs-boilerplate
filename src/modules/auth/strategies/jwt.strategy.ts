import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, HttpStatus } from '@nestjs/common';
import { UserRepository } from '../../users/repositories/user.repository';
import { CustomException } from '../../../common/exceptions/custom.exception';

interface JwtPayload {
  sub: string;
  login: string;
  iat?: number;
  exp?: number;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly userRepository: UserRepository) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'secretKey',
    });
  }

  async validate(payload: JwtPayload) {
    const user = await this.userRepository.findByUuid(payload.sub);
    if (!user) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.UNAUTHORIZED,
        data: 'Token inválido ou usuário não encontrado',
      });
    }
    return user; // Attached to request.user
  }
}
