import { ProductEntity } from '../entities/product.entity';
import { HateoasUtil } from '../../../common/utils/hateoas.util';

export abstract class ProductMapper {
  static toResponse(product: ProductEntity) {
    const { id, categoryId, ...productResponse } = product;
    void id;
    void categoryId;
    return HateoasUtil.format(productResponse, [
      { rel: 'self', method: 'GET', href: `/products/${product.uuid}` },
      { rel: 'update', method: 'PUT', href: `/products/${product.uuid}` },
      { rel: 'delete', method: 'DELETE', href: `/products/${product.uuid}` },
      { rel: 'all', method: 'GET', href: '/products' },
    ]);
  }

  static toCollectionResponse(products: ProductEntity[]) {
    const items = products.map((product) => {
      const { id, categoryId, ...productResponse } = product;
      void id;
      void categoryId;
      return HateoasUtil.format(productResponse, [
        { rel: 'self', method: 'GET', href: `/products/${product.uuid}` },
      ]);
    });
    return HateoasUtil.formatCollection(items, [
      { rel: 'create', method: 'POST', href: '/products' },
    ]);
  }

  static toLinksDefault() {
    return HateoasUtil.format({}, [
      {
        rel: 'create',
        href: `/products`,
        method: 'POST',
        description: 'Criar novo produto',
      },
    ]);
  }
}
