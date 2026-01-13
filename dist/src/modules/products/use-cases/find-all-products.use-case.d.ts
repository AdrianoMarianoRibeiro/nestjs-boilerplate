import { ProductRepository } from '../repositories/product.repository';
import { ProductEntity } from '../entities/product.entity';
export declare class FindAllProductsUseCase {
    private readonly productRepository;
    constructor(productRepository: ProductRepository);
    execute(): Promise<ProductEntity[]>;
}
