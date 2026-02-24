import { Module } from '@nestjs/common';
import { ProductController } from './product.controller';
import { CreateProductUseCase } from './use-cases/create-product.use-case';
import { FindAllProductsUseCase } from './use-cases/find-all-products.use-case';
import { FindProductByUuidUseCase } from './use-cases/find-product-by-uuid.use-case';
import { UpdateProductUseCase } from './use-cases/update-product.use-case';
import { UpdateProductImagesUseCase } from './use-cases/update-product-images.use-case';
import { DeleteProductUseCase } from './use-cases/delete-product.use-case';
import { FindLowStockProductsUseCase } from './use-cases/find-low-stock-products.use-case';
import { FindProductsForSaleUseCase } from './use-cases/find-products-for-sale.use-case';
import { ProductRepository } from './repositories/product.repository';
import { PrismaModule } from '../../common/prisma/prisma.module';
import { CategoriesModule } from '../categories/categories.module';
import { FilesModule } from '../files/files.module';
import { MinioStorageService } from '../../common/services/minio-storage.service';
import { FileValidationService } from '../../common/services/file-validation.service';

@Module({
  imports: [PrismaModule, CategoriesModule, FilesModule],
  controllers: [ProductController],
  providers: [
    CreateProductUseCase,
    FindAllProductsUseCase,
    FindProductsForSaleUseCase,
    FindLowStockProductsUseCase,
    FindProductByUuidUseCase,
    UpdateProductUseCase,
    UpdateProductImagesUseCase,
    DeleteProductUseCase,
    ProductRepository,
    FileValidationService, // Novo service para validação de arquivos
    // Prover IStorageService usando MinioStorageService (importado do FilesModule)
    {
      provide: 'IStorageService',
      useExisting: MinioStorageService,
    },
  ],
  exports: [ProductRepository, FindProductsForSaleUseCase],
})
export class ProductsModule {}
