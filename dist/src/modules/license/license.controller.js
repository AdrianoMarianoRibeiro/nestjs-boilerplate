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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LicenseController = void 0;
const common_1 = require("@nestjs/common");
const activate_license_use_case_1 = require("./use-cases/activate-license.use-case");
const activate_license_dto_1 = require("./dto/activate-license.dto");
const license_repository_1 = require("./repositories/license.repository");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const public_decorator_1 = require("../../common/decorators/public.decorator");
const license_mapper_1 = require("./mappers/license.mapper");
let LicenseController = class LicenseController {
    activateLicenseUseCase;
    licenseRepository;
    constructor(activateLicenseUseCase, licenseRepository) {
        this.activateLicenseUseCase = activateLicenseUseCase;
        this.licenseRepository = licenseRepository;
    }
    async activate(activateLicenseDto) {
        const license = await this.activateLicenseUseCase.execute(activateLicenseDto);
        return license_mapper_1.LicenseMapper.toResponse(license);
    }
    async getStatus() {
        const license = await this.licenseRepository.findLatest();
        if (!license)
            return null;
        return license_mapper_1.LicenseMapper.toResponse(license);
    }
};
exports.LicenseController = LicenseController;
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Post)('activate'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [activate_license_dto_1.ActivateLicenseDto]),
    __metadata("design:returntype", Promise)
], LicenseController.prototype, "activate", null);
__decorate([
    (0, common_1.Get)('status'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], LicenseController.prototype, "getStatus", null);
exports.LicenseController = LicenseController = __decorate([
    (0, roles_decorator_1.Roles)('ADMIN'),
    (0, common_1.Controller)('license'),
    __metadata("design:paramtypes", [activate_license_use_case_1.ActivateLicenseUseCase,
        license_repository_1.LicenseRepository])
], LicenseController);
//# sourceMappingURL=license.controller.js.map