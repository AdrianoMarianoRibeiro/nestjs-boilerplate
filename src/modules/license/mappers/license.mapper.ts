import { LicenseEntity } from '../entities/license.entity';
import { HateoasUtil } from '../../../common/utils/hateoas.util';

export abstract class LicenseMapper {
  static toResponse(license: LicenseEntity) {
    const { id, ...licenseResponse } = license;
    void id;
    return HateoasUtil.format(licenseResponse, [
      { rel: 'self', method: 'GET', href: `/license/${license.uuid}` },
    ]);
  }
}
