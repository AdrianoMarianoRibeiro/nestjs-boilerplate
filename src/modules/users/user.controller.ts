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
  Query,
} from '@nestjs/common';
import { QueryDto } from 'src/common/dtos';
import { IPagination } from 'src/common/interfaces';
import { HateoasUtil } from 'src/common/utils/hateoas.util';
import {
  ApiCreateUser,
  ApiDeleteUser,
  ApiFindAllUsers,
  ApiFindUserByUuid,
  ApiUpdateUser,
} from '../../common/decorators/docs/swagger/users.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationMapper } from '../../common/mappers';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserEntity } from './entities/user.entity';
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
  async findAll(@Query() queryDto: QueryDto): Promise<IPagination<any>> {
    const page = queryDto.page ?? 1;
    const limit = queryDto.limit ?? 10;

    // 1. Executar UseCase
    const { users, total } = await this.findAllUsersUseCase.executePaginated(
      page,
      limit,
    );

    // 2. Mapear dados
    const mappedUsers = users.map((user: UserEntity) =>
      UserMapper.toResponse(user),
    );

    // 3. Calcular metadados
    const meta = PaginationMapper.calculateMeta(total, page, limit);

    return HateoasUtil.formatPaginated(mappedUsers, meta, [
      {
        rel: 'create',
        href: `/users`,
        method: 'POST',
        description: 'Criar novo usuário',
      },
    ]);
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
