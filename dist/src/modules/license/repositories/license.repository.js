"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LicenseRepository = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../common/prisma/prisma.service");
const license_entity_1 = require("../entities/license.entity");
let LicenseRepository = class LicenseRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async activate(data) {
        const license = await this.prisma.license.create({
            data,
        });
        return new license_entity_1.LicenseEntity(license);
    }
    async findLatest() {
        const license = await this.prisma.license.findFirst({
            where: { deletedAt: null },
            orderBy: { createdAt: 'desc' },
            include: { user: true },
        });
        return license ? new license_entity_1.LicenseEntity(license) : null;
    }
    async findValidByUserUuid(userUuid) {
        const license = await this.prisma.license.findFirst({
            where: {
                user: { uuid: userUuid },
                expiresAt: { gt: new Date() },
                deletedAt: null,
            },
            orderBy: { expiresAt: 'desc' },
            include: { user: true },
        });
        return license ? new license_entity_1.LicenseEntity(license) : null;
    }
};
exports.LicenseRepository = LicenseRepository;
exports.LicenseRepository = LicenseRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], LicenseRepository);
//# sourceMappingURL=license.repository.js.map