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
import { HateoasUtil } from '../../common/utils/hateoas.util';

@Controller('categories')
export class CategoryController {
  constructor(
    private readonly createCategoryUseCase: CreateCategoryUseCase,
    private readonly findAllCategoriesUseCase: FindAllCategoriesUseCase,
    private readonly findCategoryByUuidUseCase: FindCategoryByUuidUseCase,
    private readonly updateCategoryUseCase: UpdateCategoryUseCase,
    private readonly deleteCategoryUseCase: DeleteCategoryUseCase,
  ) {}

  @Post()
  async create(@Body() createCategoryDto: CreateCategoryDto) {
    const category =
      await this.createCategoryUseCase.execute(createCategoryDto);
    return HateoasUtil.format(category, [
      { rel: 'self', method: 'GET', href: `/categories/${category.uuid}` },
      { rel: 'update', method: 'PUT', href: `/categories/${category.uuid}` },
      { rel: 'delete', method: 'DELETE', href: `/categories/${category.uuid}` },
      { rel: 'all', method: 'GET', href: '/categories' },
    ]);
  }

  @Get()
  async findAll() {
    const categories = await this.findAllCategoriesUseCase.execute();
    return HateoasUtil.formatCollection(
      categories.map((category) =>
        HateoasUtil.format(category, [
          { rel: 'self', method: 'GET', href: `/categories/${category.uuid}` },
        ]),
      ),
      [{ rel: 'create', method: 'POST', href: '/categories' }],
    );
  }

  @Get(':uuid')
  async findOne(@Param('uuid') uuid: string) {
    const category = await this.findCategoryByUuidUseCase.execute(uuid);
    return HateoasUtil.format(category, [
      { rel: 'self', method: 'GET', href: `/categories/${category.uuid}` },
      { rel: 'update', method: 'PUT', href: `/categories/${category.uuid}` },
      { rel: 'delete', method: 'DELETE', href: `/categories/${category.uuid}` },
      { rel: 'all', method: 'GET', href: '/categories' },
    ]);
  }

  @Put(':uuid')
  async update(
    @Param('uuid') uuid: string,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ) {
    const category = await this.updateCategoryUseCase.execute(
      uuid,
      updateCategoryDto,
    );
    return HateoasUtil.format(category, [
      { rel: 'self', method: 'GET', href: `/categories/${category.uuid}` },
      { rel: 'all', method: 'GET', href: '/categories' },
    ]);
  }

  @Delete(':uuid')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('uuid') uuid: string) {
    await this.deleteCategoryUseCase.execute(uuid);
  }
}
