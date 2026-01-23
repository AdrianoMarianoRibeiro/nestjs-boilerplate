import { StockMovementEntity } from '../entities/stock-movement.entity';
import { HateoasUtil } from '../../../common/utils/hateoas.util';

export abstract class StockMapper {
  static toResponse(movement: StockMovementEntity) {
    const { id, productId, ...movementResponse } = movement;
    void id;
    void productId;
    return HateoasUtil.format(movementResponse, [
      { rel: 'self', method: 'GET', href: `/stock/movements/${movement.uuid}` },
      { rel: 'all', method: 'GET', href: '/stock/movements' },
    ]);
  }

  static toCollectionResponse(movements: StockMovementEntity[]) {
    const items = movements.map((movement) => {
      const { id, productId, ...movementResponse } = movement;
      void id;
      void productId;
      return HateoasUtil.format(movementResponse, [
        {
          rel: 'self',
          method: 'GET',
          href: `/stock/movements/${movement.uuid}`,
        },
      ]);
    });
    return HateoasUtil.formatCollection(items, [
      { rel: 'create', method: 'POST', href: '/stock/movements' },
    ]);
  }

  static toProductMovementsResponse(
    movements: StockMovementEntity[],
    productUuid: string,
  ) {
    const items = movements.map((movement) => {
      const { id, productId, ...movementResponse } = movement;
      void id;
      void productId;
      return HateoasUtil.format(movementResponse, [
        {
          rel: 'self',
          method: 'GET',
          href: `/stock/movements/${movement.uuid}`,
        },
      ]);
    });
    return HateoasUtil.formatCollection(items, [
      { rel: 'product', method: 'GET', href: `/products/${productUuid}` },
    ]);
  }

  static toLinksDefault() {
    return HateoasUtil.format({}, [
      {
        rel: 'create',
        href: `/stock/movements`,
        method: 'POST',
        description: 'Registrar movimentação de estoque',
      },
    ]);
  }
}
