import { LicenseRepository } from '../repositories/license.repository';
import { ActivateLicenseDto } from '../dto/activate-license.dto';
import { LicenseEntity } from '../entities/license.entity';
export declare class ActivateLicenseUseCase {
    private readonly licenseRepository;
    constructor(licenseRepository: LicenseRepository);
    execute(dto: ActivateLicenseDto): Promise<LicenseEntity>;
}
