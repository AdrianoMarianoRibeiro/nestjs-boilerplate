import { UserRepository } from '../repositories/user.repository';
import { UserEntity } from '../entities/user.entity';
export declare class FindUserByUuidUseCase {
    private readonly userRepository;
    constructor(userRepository: UserRepository);
    execute(uuid: string): Promise<UserEntity>;
}
