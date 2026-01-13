import { CategoryRepository } from '../repositories/category.repository';
import { CategoryEntity } from '../entities/category.entity';
export declare class FindAllCategoriesUseCase {
    private readonly categoryRepository;
    constructor(categoryRepository: CategoryRepository);
    execute(): Promise<CategoryEntity[]>;
}
