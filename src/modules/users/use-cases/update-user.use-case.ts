import { Injectable } from '@nestjs/common';
import { UserRepository } from '../repositories/user.repository';
import { UpdateUserDto } from '../dto/update-user.dto';
import { UserEntity } from '../entities/user.entity';

@Injectable()
export class UpdateUserUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(
    uuid: string,
    data: UpdateUserDto,
    currentUser?: UserEntity,
  ): Promise<UserEntity> {
    return this.userRepository.update(uuid, data, currentUser);
  }
}
