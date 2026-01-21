import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CreateCategoryUseCase } from './use-cases/create-category.use-case';
import { FindAllCategoriesUseCase } from './use-cases/find-all-categories.use-case';
import { FindCategoryByUuidUseCase } from './use-cases/find-category-by-uuid.use-case';
import { UpdateCategoryUseCase } from './use-cases/update-category.use-case';
import { DeleteCategoryUseCase } from './use-cases/delete-category.use-case';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuthUser } from '../../common/decorators/user-auth.decorator';
import { UserEntity } from '../users/entities/user.entity';
import { CategoryMapper } from './mappers/category.mapper';
import {
  ApiCreateCategory,
  ApiDeleteCategory,
  ApiFindAllCategories,
  ApiFindCategoryByUuid,
  ApiUpdateCategory,
} from '../../common/decorators/docs/swagger/categories.decorator';

@Roles('ADMIN', 'OPERATOR')
@Controller('categories')
export class CategoryController {
  constructor(
    private readonly createCategoryUseCase: CreateCategoryUseCase,
    private readonly findAllCategoriesUseCase: FindAllCategoriesUseCase,
    private readonly findCategoryByUuidUseCase: FindCategoryByUuidUseCase,
    private readonly updateCategoryUseCase: UpdateCategoryUseCase,
    private readonly deleteCategoryUseCase: DeleteCategoryUseCase,
  ) {}

  @ApiCreateCategory()
  @Post()
  async create(
    @Body() createCategoryDto: CreateCategoryDto,
    @AuthUser() currentUser: UserEntity,
  ) {
    const category = await this.createCategoryUseCase.execute(
      createCategoryDto,
      currentUser,
    );
    return CategoryMapper.toResponse(category);
  }

  @ApiFindAllCategories()
  @Get()
  async findAll(@AuthUser() currentUser: UserEntity) {
    const categories = await this.findAllCategoriesUseCase.execute(currentUser);
    return CategoryMapper.toCollectionResponse(categories);
  }

  @ApiFindCategoryByUuid()
  @Get(':uuid')
  async findOne(
    @Param('uuid') uuid: string,
    @AuthUser() currentUser: UserEntity,
  ) {
    const category = await this.findCategoryByUuidUseCase.execute(
      uuid,
      currentUser,
    );
    return CategoryMapper.toResponse(category);
  }

  @ApiUpdateCategory()
  @Put(':uuid')
  async update(
    @Param('uuid') uuid: string,
    @Body() updateCategoryDto: UpdateCategoryDto,
    @AuthUser() currentUser: UserEntity,
  ) {
    const category = await this.updateCategoryUseCase.execute(
      uuid,
      updateCategoryDto,
      currentUser,
    );
    return CategoryMapper.toResponse(category);
  }

  @ApiDeleteCategory()
  @Delete(':uuid')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('uuid') uuid: string,
    @AuthUser() currentUser: UserEntity,
  ) {
    return this.deleteCategoryUseCase.execute(uuid, currentUser);
  }
}
