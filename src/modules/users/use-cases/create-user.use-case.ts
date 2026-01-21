import { HttpStatus, Injectable } from '@nestjs/common';
import { BcryptService } from 'src/modules/auth/service/bcrypt.service';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { CreateUserDto } from '../dto/create-user.dto';
import { UserEntity } from '../entities/user.entity';
import { UserRepository } from '../repositories/user.repository';

@Injectable()
export class CreateUserUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly bcryptService: BcryptService,
  ) {}

  async execute(
    dto: CreateUserDto,
    currentUser?: UserEntity,
  ): Promise<UserEntity> {
    const existingUser = await this.userRepository.findByLogin(dto.login);
    if (existingUser) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.CONFLICT,
        data: 'Usuário com este login já existe',
      });
    }

    const hashedPassword = await this.bcryptService.hash(dto.password);

    // Passa a licença do usuário logado para o novo usuário (se houver usuário logado)
    const customerLicenseId = currentUser?.customerLicenseId;

    return this.userRepository.create({
      ...dto,
      password: hashedPassword,
      customerLicenseId,
    });
  }
}
