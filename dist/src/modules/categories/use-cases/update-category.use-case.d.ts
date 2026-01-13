import { CategoryRepository } from '../repositories/category.repository';
import { UpdateCategoryDto } from '../dto/update-category.dto';
import { CategoryEntity } from '../entities/category.entity';
export declare class UpdateCategoryUseCase {
    private readonly categoryRepository;
    constructor(categoryRepository: CategoryRepository);
    execute(uuid: string, data: UpdateCategoryDto): Promise<CategoryEntity>;
}
