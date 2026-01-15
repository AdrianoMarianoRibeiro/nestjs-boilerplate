import { PrismaService } from '../../../common/prisma/prisma.service';
import { LicenseEntity } from '../entities/license.entity';
export declare class LicenseRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    activate(data: {
        key: string;
        validityInDays: number;
        expiresAt: Date;
        userId: bigint;
    }): Promise<LicenseEntity>;
    findLatest(): Promise<LicenseEntity | null>;
    findValidByUserUuid(userUuid: string): Promise<LicenseEntity | null>;
}
