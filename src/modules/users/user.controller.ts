import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { QueryDto } from '../../common/dtos';
import { IResponse } from '../../common/interfaces';
import {
  ApiCreateUser,
  ApiDeleteUser,
  ApiFindAllUsers,
  ApiFindUserByUuid,
  ApiToggleUserActiveStatus,
  ApiUpdateUser,
} from '../../common/decorators/docs/swagger/users.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import {
  AuthUser,
  OptionalAuthUser,
} from '../../common/decorators/user-auth.decorator';
import { PaginationMapper, ResponseApiMapper } from '../../common/mappers';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserEntity } from './entities/user.entity';
import { UserMapper } from './mappers/user.mapper';
import { CreateUserUseCase } from './use-cases/create-user.use-case';
import { DeleteUserUseCase } from './use-cases/delete-user.use-case';
import { FindAllUsersUseCase } from './use-cases/find-all-users.use-case';
import { FindUserByUuidUseCase } from './use-cases/find-user-by-id.use-case';
import { ToggleUserActiveStatusUseCase } from './use-cases/toggle-user-active-status.use-case';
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
    private readonly toggleUserActiveStatusUseCase: ToggleUserActiveStatusUseCase,
  ) {}

  @ApiCreateUser()
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createUserDto: CreateUserDto,
    @OptionalAuthUser() currentUser?: UserEntity,
  ) {
    const user = await this.createUserUseCase.execute(
      createUserDto,
      currentUser,
    );
    return UserMapper.toResponse(user);
  }

  @ApiFindAllUsers()
  @Get()
  async findAll(
    @Query() queryDto: QueryDto,
    @AuthUser() currentUser: UserEntity,
  ): Promise<IResponse<any>> {
    const { users, total } = await this.findAllUsersUseCase.executePaginated(
      queryDto,
      currentUser,
    );

    return ResponseApiMapper.toResponse({
      statusCode: HttpStatus.OK,
      message: 'Operação realizada com sucesso!',
      data: {
        items: users.map((user: UserEntity) => UserMapper.toResponse(user)),
        meta: PaginationMapper.calculateMeta(
          total,
          queryDto.page || 1,
          queryDto.limit || 10,
        ),
        _links: UserMapper.toLinksDefault()._links,
      },
    });
  }

  @ApiFindUserByUuid()
  @Get(':uuid')
  async findOne(
    @Param('uuid') uuid: string,
    @AuthUser() currentUser: UserEntity,
  ) {
    const user = await this.findUserByUuidUseCase.execute(uuid, currentUser);
    return UserMapper.toResponse(user);
  }

  @ApiUpdateUser()
  @Put(':uuid')
  async update(
    @Param('uuid') uuid: string,
    @Body() updateUserDto: UpdateUserDto,
    @AuthUser() currentUser: UserEntity,
  ) {
    const user = await this.updateUserUseCase.execute(
      uuid,
      updateUserDto,
      currentUser,
    );
    return UserMapper.toResponse(user);
  }

  @ApiDeleteUser()
  @Delete(':uuid')
  @HttpCode(HttpStatus.OK)
  async remove(
    @Param('uuid') uuid: string,
    @AuthUser() currentUser: UserEntity,
  ): Promise<boolean> {
    return await this.deleteUserUseCase.execute(uuid, currentUser);
  }

  @ApiToggleUserActiveStatus()
  @Patch(':uuid/toggle-active')
  async toggleActive(
    @Param('uuid') uuid: string,
    @AuthUser() currentUser: UserEntity,
  ) {
    const user = await this.toggleUserActiveStatusUseCase.execute(
      uuid,
      currentUser,
    );
    return UserMapper.toResponse(user);
  }
}
