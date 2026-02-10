import {
  FilesInterceptor,
  MemoryStorage,
  MemoryStorageFile,
  UploadedFiles,
} from '@blazity/nest-file-fastify';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiCreateProduct,
  ApiDeleteProduct,
  ApiFindAllProducts,
  ApiFindProductByUuid,
  ApiUpdateProduct,
  ApiUpdateProductImages,
} from '../../common/decorators/docs/swagger/products.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuthUser } from '../../common/decorators/user-auth.decorator';
import { QueryDto } from '../../common/dtos/query.dto';
import { CustomException } from '../../common/exceptions/custom.exception';
import { IResponse } from '../../common/interfaces/response.interface';
import { PaginationMapper } from '../../common/mappers/pagination.mapper';
import { ResponseApiMapper } from '../../common/mappers/response-api.mapper';
import { UserEntity } from '../users/entities/user.entity';
import { PRODUCT_IMAGE_VALIDATION } from './constants/product-image-validation.constants';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductEntity } from './entities/product.entity';
import { ProductMapper } from './mappers/product.mapper';
import { CreateProductUseCase } from './use-cases/create-product.use-case';
import { DeleteProductUseCase } from './use-cases/delete-product.use-case';
import { FindAllProductsUseCase } from './use-cases/find-all-products.use-case';
import { FindProductByUuidUseCase } from './use-cases/find-product-by-uuid.use-case';
import { UpdateProductImagesUseCase } from './use-cases/update-product-images.use-case';
import { UpdateProductUseCase } from './use-cases/update-product.use-case';
import { FileUrlService } from '../../common/services/file-url.service';

@Roles('ADMIN', 'OPERATOR')
@Controller('products')
export class ProductController {
  constructor(
    private readonly createProductUseCase: CreateProductUseCase,
    private readonly findAllProductsUseCase: FindAllProductsUseCase,
    private readonly findProductByUuidUseCase: FindProductByUuidUseCase,
    private readonly updateProductUseCase: UpdateProductUseCase,
    private readonly updateProductImagesUseCase: UpdateProductImagesUseCase,
    private readonly deleteProductUseCase: DeleteProductUseCase,
    private readonly fileUrlService: FileUrlService,
  ) {}

  @ApiCreateProduct()
  @Post()
  @UseInterceptors(
    FilesInterceptor(
      'images[]',
      PRODUCT_IMAGE_VALIDATION.validationOptions.maxFiles,
      {
        storage: new MemoryStorage(),
        limits: {
          fileSize: PRODUCT_IMAGE_VALIDATION.validationOptions.maxSizeInBytes,
          files: PRODUCT_IMAGE_VALIDATION.validationOptions.maxFiles,
        },
        filter: (req, file) => {
          return PRODUCT_IMAGE_VALIDATION.validationOptions.allowedMimeTypes.includes(
            file.mimetype,
          );
        },
      },
    ),
  )
  async create(
    @Body() createProductDto: CreateProductDto,
    @UploadedFiles() images: MemoryStorageFile[] = [],
    @AuthUser() currentUser: UserEntity,
  ) {
    // Executar UseCase com imagens
    const product = await this.createProductUseCase.execute(
      createProductDto,
      currentUser,
      images,
    );

    return ProductMapper.toResponse(product, this.fileUrlService);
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
          ProductMapper.toResponse(product, this.fileUrlService),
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
    return ProductMapper.toResponse(product, this.fileUrlService);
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
    return ProductMapper.toResponse(product, this.fileUrlService);
  }

  @ApiUpdateProductImages()
  @Patch(':uuid/images')
  @UseInterceptors(
    FilesInterceptor(
      'images',
      PRODUCT_IMAGE_VALIDATION.validationOptions.maxFiles,
      {
        storage: new MemoryStorage(),
        limits: {
          fileSize: PRODUCT_IMAGE_VALIDATION.validationOptions.maxSizeInBytes,
          files: PRODUCT_IMAGE_VALIDATION.validationOptions.maxFiles,
        },
        filter: (req, file) => {
          return PRODUCT_IMAGE_VALIDATION.validationOptions.allowedMimeTypes.includes(
            file.mimetype,
          );
        },
      },
    ),
  )
  async updateImages(
    @Param('uuid') uuid: string,
    @UploadedFiles() images: MemoryStorageFile[] = [],
    @AuthUser() currentUser: UserEntity,
  ) {
    // Validar se pelo menos uma imagem foi fornecida
    if (images.length === 0) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.BAD_REQUEST,
        data: 'Pelo menos uma imagem deve ser fornecida',
      });
    }

    // Executar UseCase para atualização de imagens
    const product = await this.updateProductImagesUseCase.execute(
      uuid,
      currentUser,
      images,
    );

    return ProductMapper.toResponse(product, this.fileUrlService);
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
