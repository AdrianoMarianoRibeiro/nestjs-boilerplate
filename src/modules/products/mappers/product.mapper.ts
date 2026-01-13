import { ProductEntity } from '../entities/product.entity';
import { HateoasUtil } from '../../../common/utils/hateoas.util';

export abstract class ProductMapper {
  static toResponse(product: ProductEntity) {
    return HateoasUtil.format(product, [
      { rel: 'self', method: 'GET', href: `/products/${product.uuid}` },
      { rel: 'update', method: 'PUT', href: `/products/${product.uuid}` },
      { rel: 'delete', method: 'DELETE', href: `/products/${product.uuid}` },
      { rel: 'all', method: 'GET', href: '/products' },
    ]);
  }

  static toCollectionResponse(products: ProductEntity[]) {
    const items = products.map((product) =>
      HateoasUtil.format(product, [
        { rel: 'self', method: 'GET', href: `/products/${product.uuid}` },
      ]),
    );
    return HateoasUtil.formatCollection(items, [
      { rel: 'create', method: 'POST', href: '/products' },
    ]);
  }
}
