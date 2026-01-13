import { Injectable } from '@nestjs/common';
import { UserRepository } from '../../users/repositories/user.repository';
import * as bcrypt from 'bcrypt';
import { UserEntity } from '../../users/entities/user.entity';

@Injectable()
export class ValidateUserUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(login: string, pass: string): Promise<UserEntity | null> {
    const user = await this.userRepository.findByLogin(login);
    if (user && user.password) {
      const isMatch = await bcrypt.compare(pass, user.password);
      if (isMatch) {
        const { password: _, ...result } = user;
        return result as UserEntity;
      }
    }
    return null;
  }
}
