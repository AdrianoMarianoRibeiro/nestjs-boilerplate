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
    create(createUserDto: CreateUserDto): Promise<import("../../common/utils/hateoas.util").HateoasResponse<import("./entities/user.entity").UserEntity>>;
    findAll(): Promise<import("../../common/utils/hateoas.util").HateoasResponse<import("./entities/user.entity").UserEntity[]>>;
    findOne(uuid: string): Promise<import("../../common/utils/hateoas.util").HateoasResponse<import("./entities/user.entity").UserEntity>>;
    update(uuid: string, updateUserDto: UpdateUserDto): Promise<import("../../common/utils/hateoas.util").HateoasResponse<import("./entities/user.entity").UserEntity>>;
    remove(uuid: string): Promise<void>;
}
