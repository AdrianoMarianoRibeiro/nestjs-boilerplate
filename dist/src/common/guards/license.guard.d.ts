import { CanActivate, ExecutionContext } from '@nestjs/common';
import { LicenseRepository } from '../../modules/license/repositories/license.repository';
export declare class LicenseGuard implements CanActivate {
    private readonly licenseRepository;
    constructor(licenseRepository: LicenseRepository);
    canActivate(context: ExecutionContext): Promise<boolean>;
}
