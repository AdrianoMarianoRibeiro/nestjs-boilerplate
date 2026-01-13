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
    create(createCategoryDto: CreateCategoryDto): Promise<import("../../common/utils/hateoas.util").HateoasResponse<import("./entities/category.entity").CategoryEntity>>;
    findAll(): Promise<import("../../common/utils/hateoas.util").HateoasResponse<import("../../common/utils/hateoas.util").HateoasResponse<import("./entities/category.entity").CategoryEntity>[]>>;
    findOne(uuid: string): Promise<import("../../common/utils/hateoas.util").HateoasResponse<import("./entities/category.entity").CategoryEntity>>;
    update(uuid: string, updateCategoryDto: UpdateCategoryDto): Promise<import("../../common/utils/hateoas.util").HateoasResponse<import("./entities/category.entity").CategoryEntity>>;
    remove(uuid: string): Promise<void>;
}
