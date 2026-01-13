import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { Request } from 'express';
import { LicenseRepository } from '../../modules/license/repositories/license.repository';

@Injectable()
export class LicenseGuard implements CanActivate {
  constructor(private readonly licenseRepository: LicenseRepository) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();

    // We allow access to the license activation endpoint even if expired
    if (request.url && request.url.includes('/license/activate')) {
      return true;
    }

    const license = await this.licenseRepository.findLatest();
    if (!license) {
      throw new ForbiddenException(
        'No license found. Please activate the system.',
      );
    }

    const now = new Date();
    if (now > license.expiresAt) {
      throw new ForbiddenException(
        `License expired on ${license.expiresAt.toLocaleDateString()}. Please renew.`,
      );
    }

    return true;
  }
}
