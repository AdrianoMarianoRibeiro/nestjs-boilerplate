import { CashierSessionEntity } from '../entities/cashier-session.entity';
import { HateoasUtil } from '../../../common/utils/hateoas.util';

export abstract class CashierMapper {
  static toResponse(session: CashierSessionEntity) {
    const { id, ...sessionResponse } = session;
    void id;
    const links = [
      { rel: 'self', method: 'GET', href: `/cashier/session/${session.uuid}` },
    ];

    if (session.status === 'OPEN') {
      links.push({
        rel: 'close',
        method: 'POST',
        href: `/cashier/${session.uuid}/close`,
      });
    }

    return HateoasUtil.format(sessionResponse, links);
  }
}
