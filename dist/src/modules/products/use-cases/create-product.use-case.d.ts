import { ProductRepository } from '../repositories/product.repository';
import { CategoryRepository } from '../../categories/repositories/category.repository';
import { CreateProductDto } from '../dto/create-product.dto';
import { ProductEntity } from '../entities/product.entity';
export declare class CreateProductUseCase {
    private readonly productRepository;
    private readonly categoryRepository;
    constructor(productRepository: ProductRepository, categoryRepository: CategoryRepository);
    execute(dto: CreateProductDto): Promise<ProductEntity>;
}
