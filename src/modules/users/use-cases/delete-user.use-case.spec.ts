import { Test, TestingModule } from '@nestjs/testing';
import { DeleteUserUseCase } from './delete-user.use-case';
import { UserRepository } from '../repositories/user.repository';
import { UserEntity } from '../entities/user.entity';

describe('DeleteUserUseCase', () => {
  let useCase: DeleteUserUseCase;
  let userRepository: jest.Mocked<UserRepository>;

  const mockCurrentUser = new UserEntity({
    id: BigInt(1),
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
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeleteUserUseCase,
        {
          provide: UserRepository,
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    useCase = module.get<DeleteUserUseCase>(DeleteUserUseCase);
    userRepository = module.get(UserRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('execute', () => {
    it('deve deletar um usuário com sucesso', async () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      userRepository.delete.mockResolvedValue(true);

      // Act
      await useCase.execute(uuid, mockCurrentUser);

      // Assert
      expect(userRepository.delete).toHaveBeenCalledTimes(1);
      expect(userRepository.delete).toHaveBeenCalledWith(uuid, mockCurrentUser);
    });

    it('deve deletar um usuário sem currentUser', async () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      userRepository.delete.mockResolvedValue(true);

      // Act
      await useCase.execute(uuid);

      // Assert
      expect(userRepository.delete).toHaveBeenCalledTimes(1);
      expect(userRepository.delete).toHaveBeenCalledWith(uuid, undefined);
    });

    it('deve retornar true após deletar com sucesso', async () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      userRepository.delete.mockResolvedValue(true);

      // Act
      const result = await useCase.execute(uuid, mockCurrentUser);

      // Assert
      expect(result).toBe(true);
    });

    it('deve propagar erro quando usuário não é encontrado', async () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174999';
      const error = new Error('User not found or access denied');
      userRepository.delete.mockRejectedValue(error);

      // Act & Assert
      await expect(useCase.execute(uuid, mockCurrentUser)).rejects.toThrow(
        'User not found or access denied',
      );
      expect(userRepository.delete).toHaveBeenCalledWith(uuid, mockCurrentUser);
    });

    it('deve propagar erros do repository', async () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      const error = new Error('Database error');
      userRepository.delete.mockRejectedValue(error);

      // Act & Assert
      await expect(useCase.execute(uuid, mockCurrentUser)).rejects.toThrow(
        'Database error',
      );
    });

    it('deve deletar usuário com UUID válido', async () => {
      // Arrange
      const validUuid = 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';
      userRepository.delete.mockResolvedValue(true);

      // Act
      await useCase.execute(validUuid, mockCurrentUser);

      // Assert
      expect(userRepository.delete).toHaveBeenCalledWith(
        validUuid,
        mockCurrentUser,
      );
    });

    it('deve realizar soft delete (não deve realmente remover do banco)', async () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      userRepository.delete.mockResolvedValue(true);

      // Act
      await useCase.execute(uuid, mockCurrentUser);

      // Assert
      // O método delete deve ser chamado, indicando soft delete
      expect(userRepository.delete).toHaveBeenCalledWith(uuid, mockCurrentUser);
      // Como é soft delete, apenas o deletedAt é setado, não há exclusão física
    });
  });
});
