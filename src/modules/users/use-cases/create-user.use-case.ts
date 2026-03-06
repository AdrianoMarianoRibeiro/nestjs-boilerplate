import { HttpStatus, Injectable } from '@nestjs/common';
import { BcryptService } from '../../auth/service/bcrypt.service';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { CustomerLicenseRepository } from '../../customer-license/repositories/customer-license.repository';
import { CreateUserDto } from '../dto/create-user.dto';
import { UserEntity } from '../entities/user.entity';
import { UserRepository } from '../repositories/user.repository';

@Injectable()
export class CreateUserUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly bcryptService: BcryptService,
    private readonly customerLicenseRepository: CustomerLicenseRepository,
  ) {}

  async execute(
    dto: CreateUserDto,
    currentUser: UserEntity,
  ): Promise<UserEntity> {
    const existingUser = await this.userRepository.findByLogin(dto.login);
    if (existingUser) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.CONFLICT,
        data: 'Usuário com este login já existe',
      });
    }

    const myLicenses = await this.customerLicenseRepository.findManyByUserUuid(
      currentUser.uuid,
    );
    if (myLicenses.length === 0) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });
    }

    const allowedUuids = new Set(myLicenses.map((license) => license.uuid));
    const invalidUuids = dto.customerLicenseUuids.filter(
      (uuid) => !allowedUuids.has(uuid),
    );
    if (invalidUuids.length > 0) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.BAD_REQUEST,
        data: `Licenças inválidas ou sem permissão: ${invalidUuids.join(', ')}`,
      });
    }

    const customerLicenseIds = myLicenses
      .filter((license) => dto.customerLicenseUuids.includes(license.uuid))
      .map((license) => license.id);

    const hashedPassword = await this.bcryptService.hash(dto.password);

    return this.userRepository.create({
      ...dto,
      password: hashedPassword,
      customerLicenseIds,
    });
  }
}
