import { Module } from '@nestjs/common';
import { BcryptService } from '../auth/service/bcrypt.service';
import { CustomerLicenseModule } from '../customer-license/customer-license.module';
import { UserRepository } from './repositories/user.repository';
import { CreateUserUseCase } from './use-cases/create-user.use-case';
import { DeleteUserUseCase } from './use-cases/delete-user.use-case';
import { FindAllUsersUseCase } from './use-cases/find-all-users.use-case';
import { FindUserByUuidUseCase } from './use-cases/find-user-by-id.use-case';
import { UpdateUserUseCase } from './use-cases/update-user.use-case';
import { UserController } from './user.controller';
import { ToggleUserActiveStatusUseCase } from './use-cases/toggle-user-active-status.use-case';

@Module({
  imports: [CustomerLicenseModule],
  controllers: [UserController],
  providers: [
    UserRepository,
    CreateUserUseCase,
    FindAllUsersUseCase,
    FindUserByUuidUseCase,
    UpdateUserUseCase,
    DeleteUserUseCase,
    ToggleUserActiveStatusUseCase,
    BcryptService,
  ],
  exports: [UserRepository],
})
export class UsersModule {}
