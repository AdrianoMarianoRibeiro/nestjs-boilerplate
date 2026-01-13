import { CreateProductUseCase } from './use-cases/create-product.use-case';
import { FindAllProductsUseCase } from './use-cases/find-all-products.use-case';
import { FindProductByUuidUseCase } from './use-cases/find-product-by-uuid.use-case';
import { UpdateProductUseCase } from './use-cases/update-product.use-case';
import { DeleteProductUseCase } from './use-cases/delete-product.use-case';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
export declare class ProductController {
    private readonly createProductUseCase;
    private readonly findAllProductsUseCase;
    private readonly findProductByUuidUseCase;
    private readonly updateProductUseCase;
    private readonly deleteProductUseCase;
    constructor(createProductUseCase: CreateProductUseCase, findAllProductsUseCase: FindAllProductsUseCase, findProductByUuidUseCase: FindProductByUuidUseCase, updateProductUseCase: UpdateProductUseCase, deleteProductUseCase: DeleteProductUseCase);
    create(createProductDto: CreateProductDto): Promise<import("../../common/utils/hateoas.util").HateoasResponse<import("./entities/product.entity").ProductEntity>>;
    findAll(): Promise<import("../../common/utils/hateoas.util").HateoasResponse<import("../../common/utils/hateoas.util").HateoasResponse<import("./entities/product.entity").ProductEntity>[]>>;
    findOne(uuid: string): Promise<import("../../common/utils/hateoas.util").HateoasResponse<import("./entities/product.entity").ProductEntity>>;
    update(uuid: string, updateProductDto: UpdateProductDto): Promise<import("../../common/utils/hateoas.util").HateoasResponse<import("./entities/product.entity").ProductEntity>>;
    remove(uuid: string): Promise<void>;
}
