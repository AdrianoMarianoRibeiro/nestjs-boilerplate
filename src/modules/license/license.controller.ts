import { Controller, Post, Body, Get } from '@nestjs/common';
import { ActivateLicenseUseCase } from './use-cases/activate-license.use-case';
import { ActivateLicenseDto } from './dto/activate-license.dto';
import { LicenseRepository } from './repositories/license.repository';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { LicenseMapper } from './mappers/license.mapper';

@Roles('ADMIN')
@Controller('license')
export class LicenseController {
  constructor(
    private readonly activateLicenseUseCase: ActivateLicenseUseCase,
    private readonly licenseRepository: LicenseRepository,
  ) {}

  @Public()
  @Post('activate')
  async activate(@Body() activateLicenseDto: ActivateLicenseDto) {
    const license =
      await this.activateLicenseUseCase.execute(activateLicenseDto);
    return LicenseMapper.toResponse(license);
  }

  @Get('status')
  async getStatus() {
    const license = await this.licenseRepository.findLatest();
    if (!license) return null;
    return LicenseMapper.toResponse(license);
  }
}
