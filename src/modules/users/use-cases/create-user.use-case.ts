import { ConflictException, Injectable } from '@nestjs/common';
import { UserRepository } from '../repositories/user.repository';
import { CreateUserDto } from '../dto/create-user.dto';
import { UserEntity } from '../entities/user.entity';

@Injectable()
export class CreateUserUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(dto: CreateUserDto): Promise<UserEntity> {
    const existingUser = await this.userRepository.findByLogin(dto.login);
    if (existingUser) {
      throw new ConflictException('User with this login already exists');
    }
    // In a real scenario, we would hash the password here.
    return this.userRepository.create(dto);
  }
}
