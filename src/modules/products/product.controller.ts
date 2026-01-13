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
import { HateoasUtil } from '../../common/utils/hateoas.util';

@Controller('products')
export class ProductController {
  constructor(
    private readonly createProductUseCase: CreateProductUseCase,
    private readonly findAllProductsUseCase: FindAllProductsUseCase,
    private readonly findProductByUuidUseCase: FindProductByUuidUseCase,
    private readonly updateProductUseCase: UpdateProductUseCase,
    private readonly deleteProductUseCase: DeleteProductUseCase,
  ) {}

  @Post()
  async create(@Body() createProductDto: CreateProductDto) {
    const product = await this.createProductUseCase.execute(createProductDto);
    return HateoasUtil.format(product, [
      { rel: 'self', method: 'GET', href: `/products/${product.uuid}` },
      { rel: 'update', method: 'PUT', href: `/products/${product.uuid}` },
      { rel: 'delete', method: 'DELETE', href: `/products/${product.uuid}` },
      { rel: 'all', method: 'GET', href: '/products' },
    ]);
  }

  @Get()
  async findAll() {
    const products = await this.findAllProductsUseCase.execute();
    return HateoasUtil.formatCollection(
      products.map((product) =>
        HateoasUtil.format(product, [
          { rel: 'self', method: 'GET', href: `/products/${product.uuid}` },
        ]),
      ),
      [{ rel: 'create', method: 'POST', href: '/products' }],
    );
  }

  @Get(':uuid')
  async findOne(@Param('uuid') uuid: string) {
    const product = await this.findProductByUuidUseCase.execute(uuid);
    return HateoasUtil.format(product, [
      { rel: 'self', method: 'GET', href: `/products/${product.uuid}` },
      { rel: 'update', method: 'PUT', href: `/products/${product.uuid}` },
      { rel: 'delete', method: 'DELETE', href: `/products/${product.uuid}` },
      { rel: 'all', method: 'GET', href: '/products' },
    ]);
  }

  @Put(':uuid')
  async update(
    @Param('uuid') uuid: string,
    @Body() updateProductDto: UpdateProductDto,
  ) {
    const product = await this.updateProductUseCase.execute(
      uuid,
      updateProductDto,
    );
    return HateoasUtil.format(product, [
      { rel: 'self', method: 'GET', href: `/products/${product.uuid}` },
      { rel: 'all', method: 'GET', href: '/products' },
    ]);
  }

  @Delete(':uuid')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('uuid') uuid: string) {
    await this.deleteProductUseCase.execute(uuid);
  }
}
