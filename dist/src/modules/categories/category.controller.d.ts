import { CreateCategoryUseCase } from './use-cases/create-category.use-case';
import { FindAllCategoriesUseCase } from './use-cases/find-all-categories.use-case';
import { FindCategoryByUuidUseCase } from './use-cases/find-category-by-uuid.use-case';
import { UpdateCategoryUseCase } from './use-cases/update-category.use-case';
import { DeleteCategoryUseCase } from './use-cases/delete-category.use-case';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
export declare class CategoryController {
    private readonly createCategoryUseCase;
    private readonly findAllCategoriesUseCase;
    private readonly findCategoryByUuidUseCase;
    private readonly updateCategoryUseCase;
    private readonly deleteCategoryUseCase;
    constructor(createCategoryUseCase: CreateCategoryUseCase, findAllCategoriesUseCase: FindAllCategoriesUseCase, findCategoryByUuidUseCase: FindCategoryByUuidUseCase, updateCategoryUseCase: UpdateCategoryUseCase, deleteCategoryUseCase: DeleteCategoryUseCase);
    create(createCategoryDto: CreateCategoryDto): Promise<{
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
    update(uuid: string, updateCategoryDto: UpdateCategoryDto): Promise<{
        _links: Record<string, unknown>;
    }>;
    remove(uuid: string): Promise<void>;
}
