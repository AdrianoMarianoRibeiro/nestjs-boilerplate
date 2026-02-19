import { Controller, Post, Body, Get } from '@nestjs/common';
import { ActivateLicenseUseCase } from './use-cases/activate-license.use-case';
import { GetLicenseStatusUseCase } from './use-cases/get-license-status.use-case';
import { ActivateLicenseDto } from './dto/activate-license.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { AuthUser } from '../../common/decorators/user-auth.decorator';
import { UserEntity } from '../users/entities/user.entity';
import { LicenseMapper } from './mappers/license.mapper';

@Controller('license')
export class LicenseController {
  constructor(
    private readonly activateLicenseUseCase: ActivateLicenseUseCase,
    private readonly getLicenseStatusUseCase: GetLicenseStatusUseCase,
  ) {}

  @Public()
  @Post('activate')
  async activate(@Body() activateLicenseDto: ActivateLicenseDto) {
    const license =
      await this.activateLicenseUseCase.execute(activateLicenseDto);
    return LicenseMapper.toResponse(license);
  }

  @Roles('ADMIN')
  @Get('status')
  async getStatus(@AuthUser() currentUser: UserEntity) {
    const license = await this.getLicenseStatusUseCase.execute(currentUser);
    if (!license) return null;
    return LicenseMapper.toResponse(license);
  }
}
