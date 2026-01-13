import { ProductRepository } from '../repositories/product.repository';
import { ProductEntity } from '../entities/product.entity';
export declare class FindProductByUuidUseCase {
    private readonly productRepository;
    constructor(productRepository: ProductRepository);
    execute(uuid: string): Promise<ProductEntity>;
}
