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
  Query,
} from '@nestjs/common';
import { CreateProductUseCase } from './use-cases/create-product.use-case';
import { FindAllProductsUseCase } from './use-cases/find-all-products.use-case';
import { FindProductByUuidUseCase } from './use-cases/find-product-by-uuid.use-case';
import { UpdateProductUseCase } from './use-cases/update-product.use-case';
import { DeleteProductUseCase } from './use-cases/delete-product.use-case';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuthUser } from '../../common/decorators/user-auth.decorator';
import { UserEntity } from '../users/entities/user.entity';
import { ProductMapper } from './mappers/product.mapper';
import {
  ApiCreateProduct,
  ApiDeleteProduct,
  ApiFindAllProducts,
  ApiFindProductByUuid,
  ApiUpdateProduct,
} from '../../common/decorators/docs/swagger/products.decorator';
import { QueryDto } from '../../common/dtos/query.dto';
import { IResponse } from '../../common/interfaces/response.interface';
import { ResponseApiMapper } from '../../common/mappers/response-api.mapper';
import { PaginationMapper } from '../../common/mappers/pagination.mapper';
import { ProductEntity } from './entities/product.entity';

@Roles('ADMIN', 'OPERATOR')
@Controller('products')
export class ProductController {
  constructor(
    private readonly createProductUseCase: CreateProductUseCase,
    private readonly findAllProductsUseCase: FindAllProductsUseCase,
    private readonly findProductByUuidUseCase: FindProductByUuidUseCase,
    private readonly updateProductUseCase: UpdateProductUseCase,
    private readonly deleteProductUseCase: DeleteProductUseCase,
  ) {}

  @ApiCreateProduct()
  @Post()
  async create(
    @Body() createProductDto: CreateProductDto,
    @AuthUser() currentUser: UserEntity,
  ) {
    const product = await this.createProductUseCase.execute(
      createProductDto,
      currentUser,
    );
    return ProductMapper.toResponse(product);
  }

  @ApiFindAllProducts()
  @Get()
  async findAll(
    @Query() queryDto: QueryDto,
    @AuthUser() currentUser: UserEntity,
  ): Promise<IResponse<any>> {
    const { products, total } =
      await this.findAllProductsUseCase.executePaginated(queryDto, currentUser);

    return ResponseApiMapper.toResponse({
      statusCode: HttpStatus.OK,
      message: 'Operação realizada com sucesso!',
      data: {
        items: products.map((product: ProductEntity) =>
          ProductMapper.toResponse(product),
        ),
        meta: PaginationMapper.calculateMeta(
          total,
          queryDto.page || 1,
          queryDto.limit || 10,
        ),
        _links: ProductMapper.toLinksDefault()._links,
      },
    });
  }

  @ApiFindProductByUuid()
  @Get(':uuid')
  async findOne(
    @Param('uuid') uuid: string,
    @AuthUser() currentUser: UserEntity,
  ) {
    const product = await this.findProductByUuidUseCase.execute(
      uuid,
      currentUser,
    );
    return ProductMapper.toResponse(product);
  }

  @ApiUpdateProduct()
  @Put(':uuid')
  async update(
    @Param('uuid') uuid: string,
    @Body() updateProductDto: UpdateProductDto,
    @AuthUser() currentUser: UserEntity,
  ) {
    const product = await this.updateProductUseCase.execute(
      uuid,
      updateProductDto,
      currentUser,
    );
    return ProductMapper.toResponse(product);
  }

  @ApiDeleteProduct()
  @Delete(':uuid')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('uuid') uuid: string,
    @AuthUser() currentUser: UserEntity,
  ) {
    return this.deleteProductUseCase.execute(uuid, currentUser);
  }
}
