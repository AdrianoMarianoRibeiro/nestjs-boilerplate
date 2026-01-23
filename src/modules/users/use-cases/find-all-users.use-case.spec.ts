import { Test, TestingModule } from '@nestjs/testing';
import { FindAllUsersUseCase } from './find-all-users.use-case';
import { UserRepository } from '../repositories/user.repository';
import { UserEntity } from '../entities/user.entity';
import { QueryDto } from '../../../common/dtos';

describe('FindAllUsersUseCase', () => {
  let useCase: FindAllUsersUseCase;
  let userRepository: jest.Mocked<UserRepository>;

  const mockUsers = [
    new UserEntity({
      id: BigInt(1),
      uuid: '123e4567-e89b-12d3-a456-426614174000',
      name: 'João Silva',
      login: 'joao.silva',
      password: 'hashedPassword',
      isActive: true,
      customerLicenseId: BigInt(1),
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
      roles: [],
    }),
    new UserEntity({
      id: BigInt(2),
      uuid: '123e4567-e89b-12d3-a456-426614174001',
      name: 'Maria Santos',
      login: 'maria.santos',
      password: 'hashedPassword',
      isActive: true,
      customerLicenseId: BigInt(1),
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
      roles: [],
    }),
  ];

  const mockCurrentUser = new UserEntity({
    id: BigInt(3),
    uuid: '123e4567-e89b-12d3-a456-426614174002',
    name: 'Admin User',
    login: 'admin',
    password: 'hashedPassword',
    isActive: true,
    customerLicenseId: BigInt(1),
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
    roles: [],
  });

  beforeEach(async () => {
    const mockUserRepository = {
      findAll: jest.fn(),
      findAllPaginated: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FindAllUsersUseCase,
        {
          provide: UserRepository,
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    useCase = module.get<FindAllUsersUseCase>(FindAllUsersUseCase);
    userRepository = module.get(UserRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('execute', () => {
    it('deve retornar todos os usuários', async () => {
      // Arrange
      userRepository.findAll.mockResolvedValue(mockUsers);

      // Act
      const result = await useCase.execute();

      // Assert
      expect(userRepository.findAll).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockUsers);
      expect(result).toHaveLength(2);
    });

    it('deve retornar array vazio quando não há usuários', async () => {
      // Arrange
      userRepository.findAll.mockResolvedValue([]);

      // Act
      const result = await useCase.execute();

      // Assert
      expect(userRepository.findAll).toHaveBeenCalledTimes(1);
      expect(result).toEqual([]);
      expect(result).toHaveLength(0);
    });

    it('deve propagar erros do repository', async () => {
      // Arrange
      const error = new Error('Database error');
      userRepository.findAll.mockRejectedValue(error);

      // Act & Assert
      await expect(useCase.execute()).rejects.toThrow('Database error');
    });
  });

  describe('executePaginated', () => {
    it('deve retornar usuários paginados com parâmetros padrão', async () => {
      // Arrange
      const queryDto: QueryDto = {};
      const mockResult = {
        users: mockUsers,
        total: 2,
      };

      userRepository.findAllPaginated.mockResolvedValue(mockResult);

      // Act
      const result = await useCase.executePaginated(queryDto, mockCurrentUser);

      // Assert
      expect(userRepository.findAllPaginated).toHaveBeenCalledWith(
        1,
        10,
        mockCurrentUser,
        undefined,
      );
      expect(result).toEqual(mockResult);
      expect(result.users).toHaveLength(2);
      expect(result.total).toBe(2);
    });

    it('deve retornar usuários paginados com page e limit personalizados', async () => {
      // Arrange
      const queryDto: QueryDto = {
        page: 2,
        limit: 20,
      };
      const mockResult = {
        users: mockUsers,
        total: 50,
      };

      userRepository.findAllPaginated.mockResolvedValue(mockResult);

      // Act
      const result = await useCase.executePaginated(queryDto, mockCurrentUser);

      // Assert
      expect(userRepository.findAllPaginated).toHaveBeenCalledWith(
        2,
        20,
        mockCurrentUser,
        undefined,
      );
      expect(result).toEqual(mockResult);
    });

    it('deve retornar usuários paginados com busca por termo', async () => {
      // Arrange
      const queryDto: QueryDto = {
        page: 1,
        limit: 10,
        search: 'João',
      };
      const filteredUsers = [mockUsers[0]];
      const mockResult = {
        users: filteredUsers,
        total: 1,
      };

      userRepository.findAllPaginated.mockResolvedValue(mockResult);

      // Act
      const result = await useCase.executePaginated(queryDto, mockCurrentUser);

      // Assert
      expect(userRepository.findAllPaginated).toHaveBeenCalledWith(
        1,
        10,
        mockCurrentUser,
        'João',
      );
      expect(result.users).toHaveLength(1);
      expect(result.total).toBe(1);
    });

    it('deve retornar array vazio quando não há resultados na busca', async () => {
      // Arrange
      const queryDto: QueryDto = {
        page: 1,
        limit: 10,
        search: 'Inexistente',
      };
      const mockResult = {
        users: [],
        total: 0,
      };

      userRepository.findAllPaginated.mockResolvedValue(mockResult);

      // Act
      const result = await useCase.executePaginated(queryDto, mockCurrentUser);

      // Assert
      expect(userRepository.findAllPaginated).toHaveBeenCalledWith(
        1,
        10,
        mockCurrentUser,
        'Inexistente',
      );
      expect(result.users).toHaveLength(0);
      expect(result.total).toBe(0);
    });

    it('deve usar page padrão 1 quando page não é fornecido', async () => {
      // Arrange
      const queryDto: QueryDto = {
        limit: 5,
      };
      const mockResult = {
        users: mockUsers,
        total: 2,
      };

      userRepository.findAllPaginated.mockResolvedValue(mockResult);

      // Act
      await useCase.executePaginated(queryDto, mockCurrentUser);

      // Assert
      expect(userRepository.findAllPaginated).toHaveBeenCalledWith(
        1,
        5,
        mockCurrentUser,
        undefined,
      );
    });

    it('deve usar limit padrão 10 quando limit não é fornecido', async () => {
      // Arrange
      const queryDto: QueryDto = {
        page: 3,
      };
      const mockResult = {
        users: [],
        total: 0,
      };

      userRepository.findAllPaginated.mockResolvedValue(mockResult);

      // Act
      await useCase.executePaginated(queryDto, mockCurrentUser);

      // Assert
      expect(userRepository.findAllPaginated).toHaveBeenCalledWith(
        3,
        10,
        mockCurrentUser,
        undefined,
      );
    });

    it('deve propagar erros do repository', async () => {
      // Arrange
      const queryDto: QueryDto = {};
      const error = new Error('Database error');
      userRepository.findAllPaginated.mockRejectedValue(error);

      // Act & Assert
      await expect(
        useCase.executePaginated(queryDto, mockCurrentUser),
      ).rejects.toThrow('Database error');
    });
  });
});
