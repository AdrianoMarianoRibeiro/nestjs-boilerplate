import { Module } from '@nestjs/common';
import { CategoryController } from './category.controller';
import { CreateCategoryUseCase } from './use-cases/create-category.use-case';
import { FindAllCategoriesUseCase } from './use-cases/find-all-categories.use-case';
import { FindCategoryByUuidUseCase } from './use-cases/find-category-by-uuid.use-case';
import { UpdateCategoryUseCase } from './use-cases/update-category.use-case';
import { DeleteCategoryUseCase } from './use-cases/delete-category.use-case';
import { CategoryRepository } from './repositories/category.repository';
import { PrismaModule } from '../../common/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [CategoryController],
  providers: [
    CreateCategoryUseCase,
    FindAllCategoriesUseCase,
    FindCategoryByUuidUseCase,
    UpdateCategoryUseCase,
    DeleteCategoryUseCase,
    CategoryRepository,
  ],
  exports: [CategoryRepository],
})
export class CategoriesModule {}
