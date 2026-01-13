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
exports.LicenseGuard = void 0;
const common_1 = require("@nestjs/common");
const license_repository_1 = require("../../modules/license/repositories/license.repository");
let LicenseGuard = class LicenseGuard {
    licenseRepository;
    constructor(licenseRepository) {
        this.licenseRepository = licenseRepository;
    }
    async canActivate(context) {
        const request = context.switchToHttp().getRequest();
        if (request.url && request.url.includes('/license/activate')) {
            return true;
        }
        const license = await this.licenseRepository.findLatest();
        if (!license) {
            throw new common_1.ForbiddenException('No license found. Please activate the system.');
        }
        const now = new Date();
        if (now > license.expiresAt) {
            throw new common_1.ForbiddenException(`License expired on ${license.expiresAt.toLocaleDateString()}. Please renew.`);
        }
        return true;
    }
};
exports.LicenseGuard = LicenseGuard;
exports.LicenseGuard = LicenseGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [license_repository_1.LicenseRepository])
], LicenseGuard);
//# sourceMappingURL=license.guard.js.map