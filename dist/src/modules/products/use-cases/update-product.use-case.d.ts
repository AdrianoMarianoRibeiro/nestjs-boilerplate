import { ProductRepository } from '../repositories/product.repository';
import { UpdateProductDto } from '../dto/update-product.dto';
import { ProductEntity } from '../entities/product.entity';
export declare class UpdateProductUseCase {
    private readonly productRepository;
    constructor(productRepository: ProductRepository);
    execute(uuid: string, data: UpdateProductDto): Promise<ProductEntity>;
}
