import { PrismaService } from '../../../common/prisma/prisma.service';
import { ProductEntity } from '../entities/product.entity';
import { CreateProductDto } from '../dto/create-product.dto';
import { UpdateProductDto } from '../dto/update-product.dto';
export declare class ProductRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(data: CreateProductDto): Promise<ProductEntity>;
    findAll(): Promise<ProductEntity[]>;
    findById(id: bigint): Promise<ProductEntity | null>;
    findByUuid(uuid: string): Promise<ProductEntity | null>;
    findByCode(code: string): Promise<ProductEntity | null>;
    update(uuid: string, data: UpdateProductDto): Promise<ProductEntity>;
    delete(uuid: string): Promise<void>;
    updateStock(uuid: string, quantity: number): Promise<void>;
}
