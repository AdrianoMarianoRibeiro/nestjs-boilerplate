import {
  CanActivate,
  ExecutionContext,
  Injectable,
  HttpStatus,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { FastifyRequest } from 'fastify';
import { LicenseRepository } from '../../modules/license/repositories/license.repository';
import { UserEntity } from '../../modules/users/entities/user.entity';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { CustomException } from '../exceptions/custom.exception';

interface AuthenticatedRequest extends FastifyRequest {
  user: UserEntity;
}

@Injectable()
export class LicenseGuard implements CanActivate {
  constructor(
    private readonly licenseRepository: LicenseRepository,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    // We allow access to the license activation endpoint even if expired
    if (request.url && request.url.includes('/license/activate')) {
      return true;
    }

    const user = request.user;
    if (!user) {
      // If there is no user, we can't check the license.
      // This might happen if JwtAuthGuard failed or isn't applied.
      return true;
    }

    const license = await this.licenseRepository.findValidByUserUuid(user.uuid);

    if (!license) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Sua licença expirou ou não é válida para este usuário. Por favor, ative uma nova licença.',
      });
    }

    return true;
  }
}
