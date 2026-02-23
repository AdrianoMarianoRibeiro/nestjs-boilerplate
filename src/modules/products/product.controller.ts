import { MemoryStorageFile, UploadedFiles } from '@blazity/nest-file-fastify';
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
  ApiFindLowStockProducts,
  ApiFindProductByUuid,
  ApiFindProductsForSale,
  ApiUpdateProduct,
  ApiUpdateProductImages,
} from '../../common/decorators/docs/swagger/products.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuthUser } from '../../common/decorators/user-auth.decorator';
import { QueryDto } from '../../common/dtos/query.dto';
import { FileInterceptorFactory } from '../../common/factories/file-interceptor.factory';
import { FileUploadLoggingInterceptor } from '../../common/interceptors/file-upload-logging.interceptor';
import { IResponse } from '../../common/interfaces/response.interface';
import { PaginationMapper } from '../../common/mappers/pagination.mapper';
import { ResponseApiMapper } from '../../common/mappers/response-api.mapper';
import { FileUrlService } from '../../common/services/file-url.service';
import { FileValidationService } from '../../common/services/file-validation.service';
import { UserEntity } from '../users/entities/user.entity';
import { PRODUCT_IMAGE_VALIDATION } from './constants/product-image-validation.constants';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductEntity } from './entities/product.entity';
import { ProductMapper } from './mappers/product.mapper';
import { CreateProductUseCase } from './use-cases/create-product.use-case';
import { DeleteProductUseCase } from './use-cases/delete-product.use-case';
import { FindAllProductsUseCase } from './use-cases/find-all-products.use-case';
import { FindLowStockProductsUseCase } from './use-cases/find-low-stock-products.use-case';
import { FindProductByUuidUseCase } from './use-cases/find-product-by-uuid.use-case';
import { FindProductsForSaleUseCase } from './use-cases/find-products-for-sale.use-case';
import { UpdateProductImagesUseCase } from './use-cases/update-product-images.use-case';
import { UpdateProductUseCase } from './use-cases/update-product.use-case';

/**
 * Controller de Produtos
 * Segue Clean Architecture - sem lógica de negócio, apenas orquestração
 * Segue Single Responsibility Principle - apenas manipulação de requests/responses
 * Segue Dependency Inversion Principle - depende de abstrações (Use Cases e Services)
 *
 * Responsabilidades:
 * - Receber requisições HTTP
 * - Validar entrada (DTOs)
 * - Delegar para Use Cases (lógica de negócio)
 * - Delegar validação de arquivos para FileValidationService
 * - Formatar resposta (via Mapper)
 */
@Roles('ADMIN', 'OPERATOR')
@Controller('products')
export class ProductController {
  constructor(
    private readonly createProductUseCase: CreateProductUseCase,
    private readonly findAllProductsUseCase: FindAllProductsUseCase,
    private readonly findLowStockProductsUseCase: FindLowStockProductsUseCase,
    private readonly findProductByUuidUseCase: FindProductByUuidUseCase,
    private readonly findProductsForSaleUseCase: FindProductsForSaleUseCase,
    private readonly updateProductUseCase: UpdateProductUseCase,
    private readonly updateProductImagesUseCase: UpdateProductImagesUseCase,
    private readonly deleteProductUseCase: DeleteProductUseCase,
    private readonly fileUrlService: FileUrlService,
    private readonly fileValidationService: FileValidationService,
  ) {}

  /**
   * Criar novo produto
   * Pode incluir imagens opcionais no momento da criação
   *
   * @param createProductDto Dados do produto
   * @param images Array opcional de imagens (máximo 3)
   * @param currentUser Usuário autenticado
   * @returns Produto criado com suas imagens
   */
  @ApiCreateProduct()
  @Post()
  @UseInterceptors(
    FileUploadLoggingInterceptor, // Log para debugging
    FileInterceptorFactory.createFilesInterceptor(
      'images',
      PRODUCT_IMAGE_VALIDATION,
    ),
  )
  async create(
    @Body() createProductDto: CreateProductDto,
    @UploadedFiles() images: MemoryStorageFile[],
    @AuthUser() currentUser: UserEntity,
  ) {
    // Delegar validação para FileValidationService (SRP)
    this.fileValidationService.validateProductImages(
      images,
      PRODUCT_IMAGE_VALIDATION.validationOptions.allowedMimeTypes,
      PRODUCT_IMAGE_VALIDATION.validationOptions.maxSizeInBytes,
      PRODUCT_IMAGE_VALIDATION.validationOptions.maxFiles,
      false, // Imagens são opcionais na criação
    );

    // Executar UseCase (lógica de negócio)
    const product = await this.createProductUseCase.execute(
      createProductDto,
      currentUser,
      images,
    );

    // Formatar resposta via Mapper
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

  @ApiFindProductsForSale()
  @Get('for-sale')
  async findForSale(
    @Query() queryDto: QueryDto,
    @AuthUser() currentUser: UserEntity,
  ): Promise<IResponse<any>> {
    const { products, total } =
      await this.findProductsForSaleUseCase.executePaginated(
        queryDto,
        currentUser,
      );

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

  @ApiFindLowStockProducts()
  @Get('low-stock')
  async findLowStock(
    @AuthUser() currentUser: UserEntity,
  ): Promise<IResponse<any>> {
    const products =
      await this.findLowStockProductsUseCase.execute(currentUser);
    return ResponseApiMapper.toResponse({
      statusCode: HttpStatus.OK,
      message: 'Operação realizada com sucesso!',
      data: {
        items: products.map((product: ProductEntity) =>
          ProductMapper.toResponse(product, this.fileUrlService),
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

  /**
   * Atualizar produto
   * Pode incluir imagens opcionais que substituirão as imagens anteriores
   *
   * @param uuid UUID do produto
   * @param updateProductDto Dados do produto a serem atualizados
   * @param images Array opcional de imagens (máximo 3)
   * @param currentUser Usuário autenticado
   * @returns Produto atualizado com suas imagens
   */
  @ApiUpdateProduct()
  @Put(':uuid')
  @UseInterceptors(
    FileUploadLoggingInterceptor, // Log para debugging
    FileInterceptorFactory.createFilesInterceptor(
      'images',
      PRODUCT_IMAGE_VALIDATION,
    ),
  )
  async update(
    @Param('uuid') uuid: string,
    @Body() updateProductDto: UpdateProductDto,
    @UploadedFiles() images: MemoryStorageFile[],
    @AuthUser() currentUser: UserEntity,
  ) {
    // Delegar validação para FileValidationService (SRP)
    // Imagens são opcionais na atualização
    if (images && images.length > 0) {
      this.fileValidationService.validateProductImages(
        images,
        PRODUCT_IMAGE_VALIDATION.validationOptions.allowedMimeTypes,
        PRODUCT_IMAGE_VALIDATION.validationOptions.maxSizeInBytes,
        PRODUCT_IMAGE_VALIDATION.validationOptions.maxFiles,
        false, // Imagens são opcionais na atualização
      );
    }

    // Executar UseCase (lógica de negócio)
    const product = await this.updateProductUseCase.execute(
      uuid,
      updateProductDto,
      currentUser,
      images.length > 0 ? images : undefined,
    );

    // Formatar resposta via Mapper
    return ProductMapper.toResponse(product, this.fileUrlService);
  }

  /**
   * Atualizar imagens de um produto
   * Substitui todas as imagens existentes pelas novas
   *
   * @param uuid UUID do produto
   * @param images Array de novas imagens (obrigatório, máximo 3)
   * @param currentUser Usuário autenticado
   * @returns Produto atualizado com novas imagens
   */
  @ApiUpdateProductImages()
  @Patch(':uuid/images')
  @UseInterceptors(
    FileUploadLoggingInterceptor, // Log para debugging
    FileInterceptorFactory.createFilesInterceptor(
      'images',
      PRODUCT_IMAGE_VALIDATION,
    ),
  )
  async updateImages(
    @Param('uuid') uuid: string,
    @UploadedFiles() images: MemoryStorageFile[],
    @AuthUser() currentUser: UserEntity,
  ) {
    // Delegar validação para FileValidationService (SRP)
    // Imagens são OBRIGATÓRIAS na atualização
    this.fileValidationService.validateProductImages(
      images,
      PRODUCT_IMAGE_VALIDATION.validationOptions.allowedMimeTypes,
      PRODUCT_IMAGE_VALIDATION.validationOptions.maxSizeInBytes,
      PRODUCT_IMAGE_VALIDATION.validationOptions.maxFiles,
      true, // Pelo menos uma imagem é obrigatória
    );

    // Executar UseCase (lógica de negócio)
    const product = await this.updateProductImagesUseCase.execute(
      uuid,
      currentUser,
      images,
    );

    // Formatar resposta via Mapper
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
