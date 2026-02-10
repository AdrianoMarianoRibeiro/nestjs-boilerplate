import { ProductEntity } from '../entities/product.entity';
import { HateoasUtil } from '../../../common/utils/hateoas.util';
import { FileUrlService } from '../../../common/services/file-url.service';
import { FileProductEntity } from '../entities/file-product.entity';

export abstract class ProductMapper {
  static toResponse(product: ProductEntity, fileUrlService: FileUrlService) {
    const {
      id,
      categoryId,
      customerLicenseId,
      files,
      category,
      ...productResponse
    } = product;
    void id;
    void categoryId;
    void customerLicenseId;

    // Transformar files em images com URL pública
    const images =
      files?.map((file: FileProductEntity) => ({
        uuid: file.uuid,
        url: fileUrlService.generatePublicUrl(file.path),
        createdAt: file.createdAt,
        updatedAt: file.updatedAt,
      })) || [];

    // Incluir categoria simplificada
    const categoryData = category
      ? {
          uuid: category.uuid,
          name: category.name,
        }
      : null;

    return HateoasUtil.format(
      {
        ...productResponse,
        images,
        category: categoryData,
      },
      [
        { rel: 'self', method: 'GET', href: `/products/${product.uuid}` },
        { rel: 'update', method: 'PUT', href: `/products/${product.uuid}` },
        { rel: 'delete', method: 'DELETE', href: `/products/${product.uuid}` },
        { rel: 'all', method: 'GET', href: '/products' },
      ],
    );
  }

  static toCollectionResponse(
    products: ProductEntity[],
    fileUrlService: FileUrlService,
  ) {
    const items = products.map((product) => {
      const {
        id,
        categoryId,
        customerLicenseId,
        files,
        category,
        ...productResponse
      } = product;
      void id;
      void categoryId;
      void customerLicenseId;

      // Transformar files em images com URL pública
      const images =
        files?.map((file) => ({
          uuid: file.uuid,
          url: fileUrlService.generatePublicUrl(file.path),
          createdAt: file.createdAt,
          updatedAt: file.updatedAt,
        })) || [];

      // Incluir categoria simplificada
      const categoryData = category
        ? {
            uuid: category.uuid,
            name: category.name,
          }
        : null;

      return HateoasUtil.format(
        {
          ...productResponse,
          images,
          category: categoryData,
        },
        [{ rel: 'self', method: 'GET', href: `/products/${product.uuid}` }],
      );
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
