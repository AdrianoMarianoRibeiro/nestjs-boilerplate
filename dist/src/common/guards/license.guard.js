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
const core_1 = require("@nestjs/core");
const license_repository_1 = require("../../modules/license/repositories/license.repository");
const public_decorator_1 = require("../decorators/public.decorator");
const custom_exception_1 = require("../exceptions/custom.exception");
let LicenseGuard = class LicenseGuard {
    licenseRepository;
    reflector;
    constructor(licenseRepository, reflector) {
        this.licenseRepository = licenseRepository;
        this.reflector = reflector;
    }
    async canActivate(context) {
        const isPublic = this.reflector.getAllAndOverride(public_decorator_1.IS_PUBLIC_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (isPublic) {
            return true;
        }
        const request = context.switchToHttp().getRequest();
        if (request.url && request.url.includes('/license/activate')) {
            return true;
        }
        const user = request.user;
        if (!user) {
            return true;
        }
        const license = await this.licenseRepository.findValidByUserUuid(user.uuid);
        if (!license) {
            throw new custom_exception_1.CustomException({
                message: 'Atenção!',
                statusCode: common_1.HttpStatus.FORBIDDEN,
                data: 'Sua licença expirou ou não é válida para este usuário. Por favor, ative uma nova licença.',
            });
        }
        return true;
    }
};
exports.LicenseGuard = LicenseGuard;
exports.LicenseGuard = LicenseGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [license_repository_1.LicenseRepository,
        core_1.Reflector])
], LicenseGuard);
//# sourceMappingURL=license.guard.js.map