import { Injectable } from '@nestjs/common';
import { UserRepository } from '../repositories/user.repository';
import { UserEntity } from '../entities/user.entity';

@Injectable()
export class FindAllUsersUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(): Promise<UserEntity[]> {
    return this.userRepository.findAll();
  }

  async executePaginated(
    page: number,
    limit: number,
  ): Promise<{ users: UserEntity[]; total: number }> {
    return this.userRepository.findAllPaginated(page, limit);
  }
}
