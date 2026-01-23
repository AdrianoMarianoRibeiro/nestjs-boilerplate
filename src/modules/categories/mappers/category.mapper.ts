import { CategoryEntity } from '../entities/category.entity';
import { HateoasUtil } from '../../../common/utils/hateoas.util';

export abstract class CategoryMapper {
  static toResponse(category: CategoryEntity) {
    const { id, ...categoryResponse } = category;
    void id;
    return HateoasUtil.format(categoryResponse, [
      { rel: 'self', method: 'GET', href: `/categories/${category.uuid}` },
      { rel: 'update', method: 'PUT', href: `/categories/${category.uuid}` },
      { rel: 'delete', method: 'DELETE', href: `/categories/${category.uuid}` },
      { rel: 'all', method: 'GET', href: '/categories' },
    ]);
  }

  static toCollectionResponse(categories: CategoryEntity[]) {
    const items = categories.map((category) => {
      const { id, ...categoryResponse } = category;
      void id;
      return HateoasUtil.format(categoryResponse, [
        { rel: 'self', method: 'GET', href: `/categories/${category.uuid}` },
      ]);
    });
    return HateoasUtil.formatCollection(items, [
      { rel: 'create', method: 'POST', href: '/categories' },
    ]);
  }

  static toLinksDefault() {
    return HateoasUtil.format({}, [
      {
        rel: 'create',
        href: `/categories`,
        method: 'POST',
        description: 'Criar nova categoria',
      },
    ]);
  }
}
