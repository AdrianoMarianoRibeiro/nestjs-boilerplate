import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';
import {
  ApiCreateUser,
  ApiDeleteUser,
  ApiFindAllUsers,
  ApiFindUserByUuid,
  ApiUpdateUser,
} from '../../common/decorators/docs/swagger/users.decorator';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserMapper } from './mappers/user.mapper';
import { CreateUserUseCase } from './use-cases/create-user.use-case';
import { DeleteUserUseCase } from './use-cases/delete-user.use-case';
import { FindAllUsersUseCase } from './use-cases/find-all-users.use-case';
import { FindUserByUuidUseCase } from './use-cases/find-user-by-id.use-case';
import { UpdateUserUseCase } from './use-cases/update-user.use-case';

@Roles('ADMIN')
@Controller('users')
export class UserController {
  constructor(
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly findAllUsersUseCase: FindAllUsersUseCase,
    private readonly findUserByUuidUseCase: FindUserByUuidUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
    private readonly deleteUserUseCase: DeleteUserUseCase,
  ) {}

  @ApiCreateUser()
  @Public()
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createUserDto: CreateUserDto) {
    const user = await this.createUserUseCase.execute(createUserDto);
    return UserMapper.toResponse(user);
  }

  @ApiFindAllUsers()
  @Get()
  async findAll() {
    const users = await this.findAllUsersUseCase.execute();
    return UserMapper.toCollectionResponse(users);
  }

  @ApiFindUserByUuid()
  @Get(':uuid')
  async findOne(@Param('uuid') uuid: string) {
    const user = await this.findUserByUuidUseCase.execute(uuid);
    return UserMapper.toResponse(user);
  }

  @ApiUpdateUser()
  @Put(':uuid')
  async update(
    @Param('uuid') uuid: string,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    const user = await this.updateUserUseCase.execute(uuid, updateUserDto);
    return UserMapper.toResponse(user);
  }

  @ApiDeleteUser()
  @Delete(':uuid')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('uuid') uuid: string) {
    return this.deleteUserUseCase.execute(uuid);
  }
}
