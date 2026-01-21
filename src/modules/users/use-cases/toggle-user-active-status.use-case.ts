import { Injectable } from '@nestjs/common';
import { UserRepository } from '../repositories/user.repository';
import { UserEntity } from '../entities/user.entity';

@Injectable()
export class ToggleUserActiveStatusUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  execute(uuid: string, currentUser?: UserEntity): Promise<UserEntity> {
    return this.userRepository.toggleActive(uuid, currentUser);
  }
}
