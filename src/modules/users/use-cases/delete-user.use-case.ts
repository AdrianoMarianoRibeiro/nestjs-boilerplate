import { Injectable } from '@nestjs/common';
import { UserRepository } from '../repositories/user.repository';
import { UserEntity } from '../entities/user.entity';

@Injectable()
export class DeleteUserUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(uuid: string, currentUser?: UserEntity): Promise<boolean> {
    return await this.userRepository.delete(uuid, currentUser);
  }
}
