import { UserRepository } from '../repositories/user.repository';
export declare class DeleteUserUseCase {
    private readonly userRepository;
    constructor(userRepository: UserRepository);
    execute(uuid: string): Promise<void>;
}
