import { PrismaService } from '../../../common/prisma/prisma.service';
import { LicenseEntity } from '../entities/license.entity';
export declare class LicenseRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    activate(data: {
        key: string;
        validityInDays: number;
    }): Promise<LicenseEntity>;
    findLatest(): Promise<LicenseEntity | null>;
    findByUuid(uuid: string): Promise<LicenseEntity | null>;
    delete(uuid: string): Promise<void>;
}
