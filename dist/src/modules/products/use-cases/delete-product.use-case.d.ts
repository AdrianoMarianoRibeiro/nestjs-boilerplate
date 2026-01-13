import { ProductRepository } from '../repositories/product.repository';
export declare class DeleteProductUseCase {
    private readonly productRepository;
    constructor(productRepository: ProductRepository);
    execute(uuid: string): Promise<void>;
}
