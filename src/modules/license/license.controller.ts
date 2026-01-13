import { Controller, Post, Body, Get } from '@nestjs/common';
import { ActivateLicenseUseCase } from './use-cases/activate-license.use-case';
import { ActivateLicenseDto } from './dto/activate-license.dto';
import { LicenseRepository } from './repositories/license.repository';
import { HateoasUtil } from '../../common/utils/hateoas.util';

@Controller('license')
export class LicenseController {
  constructor(
    private readonly activateLicenseUseCase: ActivateLicenseUseCase,
    private readonly licenseRepository: LicenseRepository,
  ) {}

  @Post('activate')
  async activate(@Body() dto: ActivateLicenseDto) {
    const license = await this.activateLicenseUseCase.execute(dto);
    return HateoasUtil.format(license, [
      { rel: 'self', method: 'GET', href: '/license/status' },
    ]);
  }

  @Get('status')
  async getStatus() {
    const license = await this.licenseRepository.findLatest();
    if (!license) return null;
    return HateoasUtil.format(license, [
      { rel: 'self', method: 'GET', href: '/license/status' },
      { rel: 'activate', method: 'POST', href: '/license/activate' },
    ]);
  }
}
