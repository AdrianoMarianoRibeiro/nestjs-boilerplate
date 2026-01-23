import { Test, TestingModule } from '@nestjs/testing';
import { HttpStatus } from '@nestjs/common';
import { UserController } from './user.controller';
import { CreateUserUseCase } from './use-cases/create-user.use-case';
import { FindAllUsersUseCase } from './use-cases/find-all-users.use-case';
import { FindUserByUuidUseCase } from './use-cases/find-user-by-id.use-case';
import { UpdateUserUseCase } from './use-cases/update-user.use-case';
import { DeleteUserUseCase } from './use-cases/delete-user.use-case';
import { ToggleUserActiveStatusUseCase } from './use-cases/toggle-user-active-status.use-case';
import { CreateUserDto, UserRole } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserEntity } from './entities/user.entity';
import { QueryDto } from '../../common/dtos';

describe('UserController', () => {
  let controller: UserController;
  let createUserUseCase: jest.Mocked<CreateUserUseCase>;
  let findAllUsersUseCase: jest.Mocked<FindAllUsersUseCase>;
  let findUserByUuidUseCase: jest.Mocked<FindUserByUuidUseCase>;
  let updateUserUseCase: jest.Mocked<UpdateUserUseCase>;
  let deleteUserUseCase: jest.Mocked<DeleteUserUseCase>;
  let toggleUserActiveStatusUseCase: jest.Mocked<ToggleUserActiveStatusUseCase>;

  const mockUserEntity = new UserEntity({
    id: BigInt(1),
    uuid: '123e4567-e89b-12d3-a456-426614174000',
    name: 'João Silva',
    login: 'joao.silva',
    password: 'hashedPassword',
    isActive: true,
    customerLicenseId: BigInt(1),
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    deletedAt: null,
    roles: [],
  });

  const mockCurrentUser = new UserEntity({
    id: BigInt(2),
    uuid: '123e4567-e89b-12d3-a456-426614174001',
    name: 'Admin User',
    login: 'admin',
    password: 'hashedPassword',
    isActive: true,
    customerLicenseId: BigInt(1),
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    deletedAt: null,
    roles: [],
  });

  beforeEach(async () => {
    const mockCreateUserUseCase = {
      execute: jest.fn(),
    };

    const mockFindAllUsersUseCase = {
      execute: jest.fn(),
      executePaginated: jest.fn(),
    };

    const mockFindUserByUuidUseCase = {
      execute: jest.fn(),
    };

    const mockUpdateUserUseCase = {
      execute: jest.fn(),
    };

    const mockDeleteUserUseCase = {
      execute: jest.fn(),
    };

    const mockToggleUserActiveStatusUseCase = {
      execute: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [
        {
          provide: CreateUserUseCase,
          useValue: mockCreateUserUseCase,
        },
        {
          provide: FindAllUsersUseCase,
          useValue: mockFindAllUsersUseCase,
        },
        {
          provide: FindUserByUuidUseCase,
          useValue: mockFindUserByUuidUseCase,
        },
        {
          provide: UpdateUserUseCase,
          useValue: mockUpdateUserUseCase,
        },
        {
          provide: DeleteUserUseCase,
          useValue: mockDeleteUserUseCase,
        },
        {
          provide: ToggleUserActiveStatusUseCase,
          useValue: mockToggleUserActiveStatusUseCase,
        },
      ],
    }).compile();

    controller = module.get<UserController>(UserController);
    createUserUseCase = module.get(CreateUserUseCase);
    findAllUsersUseCase = module.get(FindAllUsersUseCase);
    findUserByUuidUseCase = module.get(FindUserByUuidUseCase);
    updateUserUseCase = module.get(UpdateUserUseCase);
    deleteUserUseCase = module.get(DeleteUserUseCase);
    toggleUserActiveStatusUseCase = module.get(ToggleUserActiveStatusUseCase);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('deve criar um novo usuário e retornar resposta formatada', async () => {
      // Arrange
      const createUserDto: CreateUserDto = {
        name: 'João Silva',
        login: 'joao.silva',
        password: 'password123',
        role: UserRole.OPERATOR,
      };

      createUserUseCase.execute.mockResolvedValue(mockUserEntity);

      // Act
      const result = await controller.create(createUserDto, mockCurrentUser);

      // Assert
      expect(createUserUseCase.execute).toHaveBeenCalledWith(
        createUserDto,
        mockCurrentUser,
      );
      expect(result).toBeDefined();
      expect(result).not.toHaveProperty('password');
      expect(result).not.toHaveProperty('id');
      expect(result).toHaveProperty('_links');
    });

    it('deve criar usuário sem currentUser', async () => {
      // Arrange
      const createUserDto: CreateUserDto = {
        name: 'João Silva',
        login: 'joao.silva',
        password: 'password123',
        role: UserRole.ADMIN,
      };

      createUserUseCase.execute.mockResolvedValue(mockUserEntity);

      // Act
      const result = await controller.create(createUserDto);

      // Assert
      expect(createUserUseCase.execute).toHaveBeenCalledWith(
        createUserDto,
        undefined,
      );
      expect(result).toBeDefined();
    });
  });

  describe('findAll', () => {
    it('deve retornar lista paginada de usuários', async () => {
      // Arrange
      const queryDto: QueryDto = { page: 1, limit: 10 };
      const mockUsers = [mockUserEntity];

      findAllUsersUseCase.executePaginated.mockResolvedValue({
        users: mockUsers,
        total: 1,
      });

      // Act
      const result = await controller.findAll(queryDto, mockCurrentUser);

      // Assert
      expect(findAllUsersUseCase.executePaginated).toHaveBeenCalledWith(
        queryDto,
        mockCurrentUser,
      );
      expect(result).toBeDefined();
      expect(result.statusCode).toBe(HttpStatus.OK);
      expect(result.message).toBe('Operação realizada com sucesso!');
      expect(result.data).toHaveProperty('items');
      expect(result.data).toHaveProperty('meta');
      expect(result.data).toHaveProperty('_links');
      expect(result.data.items).toHaveLength(1);
    });

    it('deve retornar lista vazia quando não há usuários', async () => {
      // Arrange
      const queryDto: QueryDto = { page: 1, limit: 10 };

      findAllUsersUseCase.executePaginated.mockResolvedValue({
        users: [],
        total: 0,
      });

      // Act
      const result = await controller.findAll(queryDto, mockCurrentUser);

      // Assert
      expect(result.data.items).toHaveLength(0);
      expect(result.data.meta.total).toBe(0);
    });

    it('deve usar valores padrão para paginação quando não fornecidos', async () => {
      // Arrange
      const queryDto: QueryDto = {};

      findAllUsersUseCase.executePaginated.mockResolvedValue({
        users: [mockUserEntity],
        total: 1,
      });

      // Act
      const result = await controller.findAll(queryDto, mockCurrentUser);

      // Assert
      expect(result.data.meta.page).toBe(1);
      expect(result.data.meta.limit).toBe(10);
    });
  });

  describe('findOne', () => {
    it('deve retornar um usuário específico', async () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      findUserByUuidUseCase.execute.mockResolvedValue(mockUserEntity);

      // Act
      const result = await controller.findOne(uuid, mockCurrentUser);

      // Assert
      expect(findUserByUuidUseCase.execute).toHaveBeenCalledWith(
        uuid,
        mockCurrentUser,
      );
      expect(result).toBeDefined();
      expect(result).not.toHaveProperty('password');
      expect(result).not.toHaveProperty('id');
      expect(result).toHaveProperty('_links');
    });
  });

  describe('update', () => {
    it('deve atualizar um usuário e retornar resposta formatada', async () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      const updateUserDto: UpdateUserDto = {
        name: 'João Silva Atualizado',
      };

      const updatedUser = new UserEntity({
        ...mockUserEntity,
        name: 'João Silva Atualizado',
      });

      updateUserUseCase.execute.mockResolvedValue(updatedUser);

      // Act
      const result = await controller.update(
        uuid,
        updateUserDto,
        mockCurrentUser,
      );

      // Assert
      expect(updateUserUseCase.execute).toHaveBeenCalledWith(
        uuid,
        updateUserDto,
        mockCurrentUser,
      );
      expect(result).toBeDefined();
      expect(result).not.toHaveProperty('password');
      expect(result).not.toHaveProperty('id');
      expect(result).toHaveProperty('_links');
    });

    it('deve atualizar múltiplos campos do usuário', async () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      const updateUserDto: UpdateUserDto = {
        name: 'João Silva Atualizado',
        login: 'joao.silva.novo',
      };

      const updatedUser = new UserEntity({
        ...mockUserEntity,
        name: 'João Silva Atualizado',
        login: 'joao.silva.novo',
      });

      updateUserUseCase.execute.mockResolvedValue(updatedUser);

      // Act
      const result = await controller.update(
        uuid,
        updateUserDto,
        mockCurrentUser,
      );

      // Assert
      expect(updateUserUseCase.execute).toHaveBeenCalledWith(
        uuid,
        updateUserDto,
        mockCurrentUser,
      );
      expect(result).toBeDefined();
    });
  });

  describe('remove', () => {
    it('deve deletar um usuário', async () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      deleteUserUseCase.execute.mockResolvedValue(true);

      // Act
      const result = await controller.remove(uuid, mockCurrentUser);

      // Assert
      expect(deleteUserUseCase.execute).toHaveBeenCalledWith(
        uuid,
        mockCurrentUser,
      );
      expect(result).toBe(true);
    });
  });

  describe('toggleActive', () => {
    it('deve alternar status ativo de um usuário', async () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      const toggledUser = new UserEntity({
        ...mockUserEntity,
        isActive: false,
      });

      toggleUserActiveStatusUseCase.execute.mockResolvedValue(toggledUser);

      // Act
      const result = await controller.toggleActive(uuid, mockCurrentUser);

      // Assert
      expect(toggleUserActiveStatusUseCase.execute).toHaveBeenCalledWith(
        uuid,
        mockCurrentUser,
      );
      expect(result).toBeDefined();
      expect(result).not.toHaveProperty('password');
      expect(result).not.toHaveProperty('id');
      expect(result).toHaveProperty('_links');
    });

    it('deve ativar um usuário inativo', async () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      const activatedUser = new UserEntity({
        ...mockUserEntity,
        isActive: true,
      });

      toggleUserActiveStatusUseCase.execute.mockResolvedValue(activatedUser);

      // Act
      const result = await controller.toggleActive(uuid, mockCurrentUser);

      // Assert
      expect(toggleUserActiveStatusUseCase.execute).toHaveBeenCalledWith(
        uuid,
        mockCurrentUser,
      );
      expect(result).toBeDefined();
    });
  });
});
