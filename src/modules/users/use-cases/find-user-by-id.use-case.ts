import { HttpStatus, Injectable } from '@nestjs/common';
import { UserRepository } from '../repositories/user.repository';
import { UserEntity } from '../entities/user.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';

@Injectable()
export class FindUserByUuidUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(uuid: string, currentUser?: UserEntity): Promise<UserEntity> {
    const user = await this.userRepository.findByUuid(uuid, currentUser);
    if (!user) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: 'Usuário não encontrado',
      });
    }
    return user;
  }
}
