import { Injectable } from '@nestjs/common';
import { UserRepository } from '../repositories/user.repository';
import { UserEntity } from '../entities/user.entity';
import { QueryDto } from '../../../common/dtos';

@Injectable()
export class FindAllUsersUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(): Promise<UserEntity[]> {
    return this.userRepository.findAll();
  }

  async executePaginated(
    queryDto: QueryDto,
    currentUser: UserEntity,
  ): Promise<{ users: UserEntity[]; total: number }> {
    const page = queryDto.page ?? 1;
    const limit = queryDto.limit ?? 10;
    return this.userRepository.findAllPaginated(
      page,
      limit,
      currentUser,
      queryDto.search,
    );
  }
}
