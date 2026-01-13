import { CategoryRepository } from '../repositories/category.repository';
export declare class DeleteCategoryUseCase {
    private readonly categoryRepository;
    constructor(categoryRepository: CategoryRepository);
    execute(uuid: string): Promise<void>;
}
