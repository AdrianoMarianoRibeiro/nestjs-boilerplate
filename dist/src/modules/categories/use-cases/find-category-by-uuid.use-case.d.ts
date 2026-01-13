import { CategoryRepository } from '../repositories/category.repository';
import { CategoryEntity } from '../entities/category.entity';
export declare class FindCategoryByUuidUseCase {
    private readonly categoryRepository;
    constructor(categoryRepository: CategoryRepository);
    execute(uuid: string): Promise<CategoryEntity>;
}
