import { LicenseEntity } from '../entities/license.entity';
import { HateoasUtil } from '../../../common/utils/hateoas.util';

export abstract class LicenseMapper {
  static toResponse(license: LicenseEntity) {
    return HateoasUtil.format(license, [
      { rel: 'self', method: 'GET', href: `/license/${license.uuid}` },
    ]);
  }
}
