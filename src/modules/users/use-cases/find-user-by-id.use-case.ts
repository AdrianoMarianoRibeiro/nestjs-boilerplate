import { Injectable, NotFoundException } from '@nestjs/common';
import { UserRepository } from '../repositories/user.repository';
import { UserEntity } from '../entities/user.entity';

@Injectable()
export class FindUserByUuidUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(uuid: string): Promise<UserEntity> {
    const user = await this.userRepository.findByUuid(uuid);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }
}
