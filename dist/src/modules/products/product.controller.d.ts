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
    create(createProductDto: CreateProductDto): Promise<{
        _links: Record<string, unknown>;
    }>;
    findAll(): Promise<{
        items: {
            _links: Record<string, unknown>;
        }[];
        _links: Record<string, unknown>;
    }>;
    findOne(uuid: string): Promise<{
        _links: Record<string, unknown>;
    }>;
    update(uuid: string, updateProductDto: UpdateProductDto): Promise<{
        _links: Record<string, unknown>;
    }>;
    remove(uuid: string): Promise<void>;
}
