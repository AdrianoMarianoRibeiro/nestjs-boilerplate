import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import {
  ApiCreateCategory,
  ApiDeleteCategory,
  ApiFindAllCategories,
  ApiFindCategoryByUuid,
  ApiGetAllCategories,
  ApiUpdateCategory,
} from '../../common/decorators/docs/swagger/categories.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuthUser } from '../../common/decorators/user-auth.decorator';
import { QueryDto } from '../../common/dtos/query.dto';
import { IResponse } from '../../common/interfaces/response.interface';
import { PaginationMapper } from '../../common/mappers/pagination.mapper';
import { ResponseApiMapper } from '../../common/mappers/response-api.mapper';
import { UserEntity } from '../users/entities/user.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { CategoryEntity } from './entities/category.entity';
import { CategoryMapper } from './mappers/category.mapper';
import { CreateCategoryUseCase } from './use-cases/create-category.use-case';
import { DeleteCategoryUseCase } from './use-cases/delete-category.use-case';
import { FindAllCategoriesUseCase } from './use-cases/find-all-categories.use-case';
import { FindCategoryByUuidUseCase } from './use-cases/find-category-by-uuid.use-case';
import { UpdateCategoryUseCase } from './use-cases/update-category.use-case';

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
  async findAll(
    @Query() queryDto: QueryDto,
    @AuthUser() currentUser: UserEntity,
  ): Promise<IResponse<any>> {
    const { categories, total } =
      await this.findAllCategoriesUseCase.executePaginated(
        queryDto,
        currentUser,
      );

    return ResponseApiMapper.toResponse({
      statusCode: HttpStatus.OK,
      message: 'Operação realizada com sucesso!',
      data: {
        items: categories.map((category: CategoryEntity) =>
          CategoryMapper.toResponse(category),
        ),
        meta: PaginationMapper.calculateMeta(
          total,
          queryDto.page || 1,
          queryDto.limit || 10,
        ),
        _links: CategoryMapper.toLinksDefault()._links,
      },
    });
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

  @ApiGetAllCategories()
  @Get('all')
  async getAll(@AuthUser() currentUser: UserEntity): Promise<any> {
    const categories = await this.findAllCategoriesUseCase.execute(currentUser);

    return ResponseApiMapper.toResponse({
      statusCode: HttpStatus.OK,
      message: 'Operação realizada com sucesso!',
      data: categories.map((category: CategoryEntity) => {
        const { id, customerLicenseId, ...categoryResponse } = category;
        void id;
        void customerLicenseId;
        return CategoryMapper.toResponse(categoryResponse as CategoryEntity);
      }),
    });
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
