import { Module } from '@nestjs/common';
import { ProductController } from './product.controller';
import { FilesController } from './files.controller';
import { CreateProductUseCase } from './use-cases/create-product.use-case';
import { FindAllProductsUseCase } from './use-cases/find-all-products.use-case';
import { FindProductByUuidUseCase } from './use-cases/find-product-by-uuid.use-case';
import { UpdateProductUseCase } from './use-cases/update-product.use-case';
import { UpdateProductImagesUseCase } from './use-cases/update-product-images.use-case';
import { DeleteProductUseCase } from './use-cases/delete-product.use-case';
import { ProductRepository } from './repositories/product.repository';
import { PrismaModule } from '../../common/prisma/prisma.module';
import { CategoriesModule } from '../categories/categories.module';
import { MinioStorageService } from '../../common/services/minio-storage.service';
import { FileUrlService } from '../../common/services/file-url.service';

@Module({
  imports: [PrismaModule, CategoriesModule],
  controllers: [ProductController, FilesController],
  providers: [
    CreateProductUseCase,
    FindAllProductsUseCase,
    FindProductByUuidUseCase,
    UpdateProductUseCase,
    UpdateProductImagesUseCase,
    DeleteProductUseCase,
    ProductRepository,
    MinioStorageService,
    FileUrlService,
    // Prover IStorageService usando MinioStorageService
    {
      provide: 'IStorageService',
      useExisting: MinioStorageService,
    },
  ],
  exports: [
    ProductRepository,
    MinioStorageService,
    FileUrlService,
    'IStorageService',
  ],
})
export class ProductsModule {}
