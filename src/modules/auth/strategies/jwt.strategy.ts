import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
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
  constructor(
    private readonly userRepository: UserRepository,
    private readonly configService: ConfigService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET') || 'secretKey',
    });
  }

  async validate(payload: JwtPayload) {
    const user = await this.userRepository.findByUuidWithRelations(payload.sub);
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
