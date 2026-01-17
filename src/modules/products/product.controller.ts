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
import { CreateProductUseCase } from './use-cases/create-product.use-case';
import { FindAllProductsUseCase } from './use-cases/find-all-products.use-case';
import { FindProductByUuidUseCase } from './use-cases/find-product-by-uuid.use-case';
import { UpdateProductUseCase } from './use-cases/update-product.use-case';
import { DeleteProductUseCase } from './use-cases/delete-product.use-case';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { ProductMapper } from './mappers/product.mapper';
import {
  ApiCreateProduct,
  ApiDeleteProduct,
  ApiFindAllProducts,
  ApiFindProductByUuid,
  ApiUpdateProduct,
} from '../../common/decorators/docs/swagger/products.decorator';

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
  async create(@Body() createProductDto: CreateProductDto) {
    const product = await this.createProductUseCase.execute(createProductDto);
    return ProductMapper.toResponse(product);
  }

  @ApiFindAllProducts()
  @Get()
  async findAll() {
    const products = await this.findAllProductsUseCase.execute();
    return ProductMapper.toCollectionResponse(products);
  }

  @ApiFindProductByUuid()
  @Get(':uuid')
  async findOne(@Param('uuid') uuid: string) {
    const product = await this.findProductByUuidUseCase.execute(uuid);
    return ProductMapper.toResponse(product);
  }

  @ApiUpdateProduct()
  @Put(':uuid')
  async update(
    @Param('uuid') uuid: string,
    @Body() updateProductDto: UpdateProductDto,
  ) {
    const product = await this.updateProductUseCase.execute(
      uuid,
      updateProductDto,
    );
    return ProductMapper.toResponse(product);
  }

  @ApiDeleteProduct()
  @Delete(':uuid')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('uuid') uuid: string) {
    return this.deleteProductUseCase.execute(uuid);
  }
}
