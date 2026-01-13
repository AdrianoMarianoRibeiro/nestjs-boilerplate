import { UserRepository } from '../repositories/user.repository';
import { UserEntity } from '../entities/user.entity';
export declare class FindAllUsersUseCase {
    private readonly userRepository;
    constructor(userRepository: UserRepository);
    execute(): Promise<UserEntity[]>;
}
