import { CreateUserUseCase } from './use-cases/create-user.use-case';
import { FindAllUsersUseCase } from './use-cases/find-all-users.use-case';
import { FindUserByUuidUseCase } from './use-cases/find-user-by-id.use-case';
import { UpdateUserUseCase } from './use-cases/update-user.use-case';
import { DeleteUserUseCase } from './use-cases/delete-user.use-case';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
export declare class UserController {
    private readonly createUserUseCase;
    private readonly findAllUsersUseCase;
    private readonly findUserByUuidUseCase;
    private readonly updateUserUseCase;
    private readonly deleteUserUseCase;
    constructor(createUserUseCase: CreateUserUseCase, findAllUsersUseCase: FindAllUsersUseCase, findUserByUuidUseCase: FindUserByUuidUseCase, updateUserUseCase: UpdateUserUseCase, deleteUserUseCase: DeleteUserUseCase);
    create(createUserDto: CreateUserDto): Promise<{
        _links: Record<string, unknown>;
    }>;
    findAll(): Promise<{
        items: {
            name: string;
            login: string;
            roles?: import("./entities/role.entity").RoleEntity[];
            id: bigint;
            uuid: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt?: Date | null;
        }[];
        _links: Record<string, unknown>;
    }>;
    findOne(uuid: string): Promise<{
        _links: Record<string, unknown>;
    }>;
    update(uuid: string, updateUserDto: UpdateUserDto): Promise<{
        _links: Record<string, unknown>;
    }>;
    remove(uuid: string): Promise<void>;
}
