import { Test, TestingModule } from '@nestjs/testing';
import { UpdateUserUseCase } from './update-user.use-case';
import { UserRepository } from '../repositories/user.repository';
import { UserEntity } from '../entities/user.entity';
import { UpdateUserDto } from '../dto/update-user.dto';

describe('UpdateUserUseCase', () => {
  let useCase: UpdateUserUseCase;
  let userRepository: jest.Mocked<UserRepository>;

  const mockUserEntity = new UserEntity({
    id: BigInt(1),
    uuid: '123e4567-e89b-12d3-a456-426614174000',
    name: 'João Silva Atualizado',
    login: 'joao.silva',
    password: 'hashedPassword',
    isActive: true,
    customerLicenseId: BigInt(1),
    createdAt: new Date(),
    updatedAt: new Date(),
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
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
    roles: [],
  });

  beforeEach(async () => {
    const mockUserRepository = {
      update: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UpdateUserUseCase,
        {
          provide: UserRepository,
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    useCase = module.get<UpdateUserUseCase>(UpdateUserUseCase);
    userRepository = module.get(UserRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('execute', () => {
    it('deve atualizar um usuário com sucesso', async () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      const updateUserDto: UpdateUserDto = {
        name: 'João Silva Atualizado',
      };

      userRepository.update.mockResolvedValue(mockUserEntity);

      // Act
      const result = await useCase.execute(
        uuid,
        updateUserDto,
        mockCurrentUser,
      );

      // Assert
      expect(userRepository.update).toHaveBeenCalledWith(
        uuid,
        updateUserDto,
        mockCurrentUser,
      );
      expect(result).toEqual(mockUserEntity);
      expect(result.name).toBe('João Silva Atualizado');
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

      userRepository.update.mockResolvedValue(updatedUser);

      // Act
      const result = await useCase.execute(
        uuid,
        updateUserDto,
        mockCurrentUser,
      );

      // Assert
      expect(userRepository.update).toHaveBeenCalledWith(
        uuid,
        updateUserDto,
        mockCurrentUser,
      );
      expect(result.name).toBe('João Silva Atualizado');
      expect(result.login).toBe('joao.silva.novo');
    });

    it('deve atualizar usuário sem currentUser', async () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      const updateUserDto: UpdateUserDto = {
        name: 'João Silva Atualizado',
      };

      userRepository.update.mockResolvedValue(mockUserEntity);

      // Act
      const result = await useCase.execute(uuid, updateUserDto);

      // Assert
      expect(userRepository.update).toHaveBeenCalledWith(
        uuid,
        updateUserDto,
        undefined,
      );
      expect(result).toEqual(mockUserEntity);
    });

    it('deve atualizar apenas o nome', async () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      const updateUserDto: UpdateUserDto = {
        name: 'Novo Nome',
      };

      const updatedUser = new UserEntity({
        ...mockUserEntity,
        name: 'Novo Nome',
      });

      userRepository.update.mockResolvedValue(updatedUser);

      // Act
      const result = await useCase.execute(
        uuid,
        updateUserDto,
        mockCurrentUser,
      );

      // Assert
      expect(result.name).toBe('Novo Nome');
      expect(result.login).toBe(mockUserEntity.login);
    });

    it('deve atualizar apenas o login', async () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      const updateUserDto: UpdateUserDto = {
        login: 'novo.login',
      };

      const updatedUser = new UserEntity({
        ...mockUserEntity,
        login: 'novo.login',
      });

      userRepository.update.mockResolvedValue(updatedUser);

      // Act
      const result = await useCase.execute(
        uuid,
        updateUserDto,
        mockCurrentUser,
      );

      // Assert
      expect(result.login).toBe('novo.login');
      expect(result.name).toBe(mockUserEntity.name);
    });

    it('deve propagar erros do repository', async () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      const updateUserDto: UpdateUserDto = {
        name: 'João Silva Atualizado',
      };
      const error = new Error('Database error');

      userRepository.update.mockRejectedValue(error);

      // Act & Assert
      await expect(
        useCase.execute(uuid, updateUserDto, mockCurrentUser),
      ).rejects.toThrow('Database error');
    });

    it('deve propagar erro quando usuário não é encontrado', async () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174999';
      const updateUserDto: UpdateUserDto = {
        name: 'João Silva Atualizado',
      };
      const error = new Error('User not found or access denied');

      userRepository.update.mockRejectedValue(error);

      // Act & Assert
      await expect(
        useCase.execute(uuid, updateUserDto, mockCurrentUser),
      ).rejects.toThrow('User not found or access denied');
    });

    it('deve passar DTO vazio sem falhar', async () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      const updateUserDto: UpdateUserDto = {};

      userRepository.update.mockResolvedValue(mockUserEntity);

      // Act
      const result = await useCase.execute(
        uuid,
        updateUserDto,
        mockCurrentUser,
      );

      // Assert
      expect(userRepository.update).toHaveBeenCalledWith(
        uuid,
        updateUserDto,
        mockCurrentUser,
      );
      expect(result).toEqual(mockUserEntity);
    });
  });
});
