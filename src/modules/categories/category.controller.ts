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
  async create(@Body() createCategoryDto: CreateCategoryDto) {
    const category =
      await this.createCategoryUseCase.execute(createCategoryDto);
    return CategoryMapper.toResponse(category);
  }

  @ApiFindAllCategories()
  @Get()
  async findAll() {
    const categories = await this.findAllCategoriesUseCase.execute();
    return CategoryMapper.toCollectionResponse(categories);
  }

  @ApiFindCategoryByUuid()
  @Get(':uuid')
  async findOne(@Param('uuid') uuid: string) {
    const category = await this.findCategoryByUuidUseCase.execute(uuid);
    return CategoryMapper.toResponse(category);
  }

  @ApiUpdateCategory()
  @Put(':uuid')
  async update(
    @Param('uuid') uuid: string,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ) {
    const category = await this.updateCategoryUseCase.execute(
      uuid,
      updateCategoryDto,
    );
    return CategoryMapper.toResponse(category);
  }

  @ApiDeleteCategory()
  @Delete(':uuid')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('uuid') uuid: string) {
    return this.deleteCategoryUseCase.execute(uuid);
  }
}
