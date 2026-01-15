import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { LicenseRepository } from '../../modules/license/repositories/license.repository';
export declare class LicenseGuard implements CanActivate {
    private readonly licenseRepository;
    private readonly reflector;
    constructor(licenseRepository: LicenseRepository, reflector: Reflector);
    canActivate(context: ExecutionContext): Promise<boolean>;
}
