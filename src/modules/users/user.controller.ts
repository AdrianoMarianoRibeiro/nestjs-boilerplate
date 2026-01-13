import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CreateUserUseCase } from './use-cases/create-user.use-case';
import { FindAllUsersUseCase } from './use-cases/find-all-users.use-case';
import { FindUserByUuidUseCase } from './use-cases/find-user-by-id.use-case';
import { UpdateUserUseCase } from './use-cases/update-user.use-case';
import { DeleteUserUseCase } from './use-cases/delete-user.use-case';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { HateoasUtil } from '../../common/utils/hateoas.util';

@Controller('users')
export class UserController {
  constructor(
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly findAllUsersUseCase: FindAllUsersUseCase,
    private readonly findUserByUuidUseCase: FindUserByUuidUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
    private readonly deleteUserUseCase: DeleteUserUseCase,
  ) {}

  @Post()
  async create(@Body() createUserDto: CreateUserDto) {
    const user = await this.createUserUseCase.execute(createUserDto);
    return HateoasUtil.format(user, [
      { rel: 'self', href: `/users/${user.uuid}`, method: 'GET' },
      { rel: 'update', href: `/users/${user.uuid}`, method: 'PUT' },
      { rel: 'delete', href: `/users/${user.uuid}`, method: 'DELETE' },
    ]);
  }

  @Get()
  async findAll() {
    const users = await this.findAllUsersUseCase.execute();
    return HateoasUtil.formatCollection(users, [
      { rel: 'self', href: '/users', method: 'GET' },
      { rel: 'create', href: '/users', method: 'POST' },
    ]);
  }

  @Get(':uuid')
  async findOne(@Param('uuid') uuid: string) {
    const user = await this.findUserByUuidUseCase.execute(uuid);
    return HateoasUtil.format(user, [
      { rel: 'self', href: `/users/${user.uuid}`, method: 'GET' },
      { rel: 'update', href: `/users/${user.uuid}`, method: 'PUT' },
      { rel: 'delete', href: `/users/${user.uuid}`, method: 'DELETE' },
    ]);
  }

  @Put(':uuid')
  async update(
    @Param('uuid') uuid: string,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    const user = await this.updateUserUseCase.execute(uuid, updateUserDto);
    return HateoasUtil.format(user, [
      { rel: 'self', href: `/users/${user.uuid}`, method: 'GET' },
      { rel: 'update', href: `/users/${user.uuid}`, method: 'PUT' },
      { rel: 'delete', href: `/users/${user.uuid}`, method: 'DELETE' },
    ]);
  }

  @Delete(':uuid')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('uuid') uuid: string) {
    return this.deleteUserUseCase.execute(uuid);
  }
}
