import { PrismaService } from '../../../common/prisma/prisma.service';
import { UserEntity } from '../entities/user.entity';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
export declare class UserRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(data: CreateUserDto): Promise<UserEntity>;
    findAll(): Promise<UserEntity[]>;
    findById(id: bigint): Promise<UserEntity | null>;
    findByUuid(uuid: string): Promise<UserEntity | null>;
    findByLogin(login: string): Promise<UserEntity | null>;
    update(uuid: string, data: UpdateUserDto): Promise<UserEntity>;
    delete(uuid: string): Promise<void>;
}
