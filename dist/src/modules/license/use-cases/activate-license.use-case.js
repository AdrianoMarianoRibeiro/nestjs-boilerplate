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
exports.ActivateLicenseUseCase = void 0;
const common_1 = require("@nestjs/common");
const license_repository_1 = require("../repositories/license.repository");
let ActivateLicenseUseCase = class ActivateLicenseUseCase {
    licenseRepository;
    constructor(licenseRepository) {
        this.licenseRepository = licenseRepository;
    }
    async execute(dto) {
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + dto.validityInDays);
        return this.licenseRepository.activate({
            ...dto,
            expiresAt,
            userId: BigInt(dto.userId),
        });
    }
};
exports.ActivateLicenseUseCase = ActivateLicenseUseCase;
exports.ActivateLicenseUseCase = ActivateLicenseUseCase = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [license_repository_1.LicenseRepository])
], ActivateLicenseUseCase);
//# sourceMappingURL=activate-license.use-case.js.map