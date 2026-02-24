import { Body, Controller, Get, Post } from '@nestjs/common';
import {
  ApiActivateLicense,
  ApiGetLicenseStatus,
} from '../../common/decorators/docs/swagger/license.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuthUser } from '../../common/decorators/user-auth.decorator';
import { UserEntity } from '../users/entities/user.entity';
import { ActivateLicenseDto } from './dto/activate-license.dto';
import { LicenseMapper } from './mappers/license.mapper';
import { ActivateLicenseUseCase } from './use-cases/activate-license.use-case';
import { GetLicenseStatusUseCase } from './use-cases/get-license-status.use-case';

@Controller('license')
export class LicenseController {
  constructor(
    private readonly activateLicenseUseCase: ActivateLicenseUseCase,
    private readonly getLicenseStatusUseCase: GetLicenseStatusUseCase,
  ) {}

  @ApiActivateLicense()
  @Roles('ADMIN')
  @Post('activate')
  async activate(@Body() activateLicenseDto: ActivateLicenseDto) {
    const license =
      await this.activateLicenseUseCase.execute(activateLicenseDto);
    return LicenseMapper.toResponse(license);
  }

  @ApiGetLicenseStatus()
  @Roles('ADMIN')
  @Get('status')
  async getStatus(@AuthUser() currentUser: UserEntity) {
    const license = await this.getLicenseStatusUseCase.execute(currentUser);
    if (!license) return null;
    return LicenseMapper.toResponse(license);
  }
}
