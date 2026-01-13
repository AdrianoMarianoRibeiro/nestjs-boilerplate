import { ActivateLicenseUseCase } from './use-cases/activate-license.use-case';
import { ActivateLicenseDto } from './dto/activate-license.dto';
import { LicenseRepository } from './repositories/license.repository';
export declare class LicenseController {
    private readonly activateLicenseUseCase;
    private readonly licenseRepository;
    constructor(activateLicenseUseCase: ActivateLicenseUseCase, licenseRepository: LicenseRepository);
    activate(activateLicenseDto: ActivateLicenseDto): Promise<import("../../common/utils/hateoas.util").HateoasResponse<import("./entities/license.entity").LicenseEntity>>;
    getStatus(): Promise<import("../../common/utils/hateoas.util").HateoasResponse<import("./entities/license.entity").LicenseEntity> | null>;
}
