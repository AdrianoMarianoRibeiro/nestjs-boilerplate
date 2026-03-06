import {
  CanActivate,
  ExecutionContext,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { FastifyRequest } from 'fastify';
import { CustomerLicenseRepository } from '../../modules/customer-license/repositories/customer-license.repository';
import { UserEntity } from '../../modules/users/entities/user.entity';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { CustomException } from '../exceptions/custom.exception';

interface AuthenticatedRequest extends FastifyRequest {
  user: UserEntity;
}

@Injectable()
export class LicenseGuard implements CanActivate {
  constructor(
    private readonly customerLicenseRepository: CustomerLicenseRepository,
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

    const isLicenseActivationEndpoint =
      request.url?.includes('/license/activate') ?? false;
    if (isLicenseActivationEndpoint) return true;

    if (!request.user) return true;

    const customerLicenses =
      await this.customerLicenseRepository.findManyByUserUuid(
        request.user.uuid,
      );

    if (customerLicenses.length === 0) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'O usuário não está associado a nenhuma licença de cliente. Entre em contato com o suporte.',
      });
    }

    const hasAtLeastOneValid = customerLicenses.some(
      (license) => license.hasValidLicense,
    );
    if (!hasAtLeastOneValid) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'A licença do cliente expirou ou não é válida. Por favor, entre em contato com o suporte.',
      });
    }

    return true;
  }
}
