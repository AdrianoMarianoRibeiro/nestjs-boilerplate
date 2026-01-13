import { PrismaService } from '../../../common/prisma/prisma.service';
import { CategoryEntity } from '../entities/category.entity';
import { CreateCategoryDto } from '../dto/create-category.dto';
import { UpdateCategoryDto } from '../dto/update-category.dto';
export declare class CategoryRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(data: CreateCategoryDto): Promise<CategoryEntity>;
    findAll(): Promise<CategoryEntity[]>;
    findById(id: bigint): Promise<CategoryEntity | null>;
    findByUuid(uuid: string): Promise<CategoryEntity | null>;
    findByName(name: string): Promise<CategoryEntity | null>;
    update(uuid: string, data: UpdateCategoryDto): Promise<CategoryEntity>;
    delete(uuid: string): Promise<void>;
}
