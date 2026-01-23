import { Test, TestingModule } from '@nestjs/testing';
import { ToggleUserActiveStatusUseCase } from './toggle-user-active-status.use-case';
import { UserRepository } from '../repositories/user.repository';
import { UserEntity } from '../entities/user.entity';

describe('ToggleUserActiveStatusUseCase', () => {
  let useCase: ToggleUserActiveStatusUseCase;
  let userRepository: jest.Mocked<UserRepository>;

  const mockActiveUser = new UserEntity({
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
  });

  const mockInactiveUser = new UserEntity({
    id: BigInt(1),
    uuid: '123e4567-e89b-12d3-a456-426614174000',
    name: 'João Silva',
    login: 'joao.silva',
    password: 'hashedPassword',
    isActive: false,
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
      toggleActive: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ToggleUserActiveStatusUseCase,
        {
          provide: UserRepository,
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    useCase = module.get<ToggleUserActiveStatusUseCase>(
      ToggleUserActiveStatusUseCase,
    );
    userRepository = module.get(UserRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('execute', () => {
    it('deve desativar um usuário ativo', async () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      userRepository.toggleActive.mockResolvedValue(mockInactiveUser);

      // Act
      const result = await useCase.execute(uuid, mockCurrentUser);

      // Assert
      expect(userRepository.toggleActive).toHaveBeenCalledWith(
        uuid,
        mockCurrentUser,
      );
      expect(result).toEqual(mockInactiveUser);
      expect(result.isActive).toBe(false);
    });

    it('deve ativar um usuário inativo', async () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      userRepository.toggleActive.mockResolvedValue(mockActiveUser);

      // Act
      const result = await useCase.execute(uuid, mockCurrentUser);

      // Assert
      expect(userRepository.toggleActive).toHaveBeenCalledWith(
        uuid,
        mockCurrentUser,
      );
      expect(result).toEqual(mockActiveUser);
      expect(result.isActive).toBe(true);
    });

    it('deve alternar status sem currentUser', async () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      userRepository.toggleActive.mockResolvedValue(mockInactiveUser);

      // Act
      const result = await useCase.execute(uuid);

      // Assert
      expect(userRepository.toggleActive).toHaveBeenCalledWith(uuid, undefined);
      expect(result).toEqual(mockInactiveUser);
    });

    it('deve retornar usuário com status alterado', async () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      const toggledUser = new UserEntity({
        ...mockActiveUser,
        isActive: false,
      });

      userRepository.toggleActive.mockResolvedValue(toggledUser);

      // Act
      const result = await useCase.execute(uuid, mockCurrentUser);

      // Assert
      expect(result.uuid).toBe(uuid);
      expect(result.isActive).toBe(false);
    });

    it('deve propagar erro quando usuário não é encontrado', async () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174999';
      const error = new Error('User not found or access denied');
      userRepository.toggleActive.mockRejectedValue(error);

      // Act & Assert
      await expect(useCase.execute(uuid, mockCurrentUser)).rejects.toThrow(
        'User not found or access denied',
      );
      expect(userRepository.toggleActive).toHaveBeenCalledWith(
        uuid,
        mockCurrentUser,
      );
    });

    it('deve propagar erros do repository', async () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      const error = new Error('Database error');
      userRepository.toggleActive.mockRejectedValue(error);

      // Act & Assert
      await expect(useCase.execute(uuid, mockCurrentUser)).rejects.toThrow(
        'Database error',
      );
    });

    it('deve alternar status múltiplas vezes', async () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000';

      // Act & Assert - Primeira alternância (ativo -> inativo)
      userRepository.toggleActive.mockResolvedValueOnce(mockInactiveUser);
      const result1 = await useCase.execute(uuid, mockCurrentUser);
      expect(result1.isActive).toBe(false);

      // Act & Assert - Segunda alternância (inativo -> ativo)
      userRepository.toggleActive.mockResolvedValueOnce(mockActiveUser);
      const result2 = await useCase.execute(uuid, mockCurrentUser);
      expect(result2.isActive).toBe(true);

      // Assert - Verificar que foi chamado duas vezes
      expect(userRepository.toggleActive).toHaveBeenCalledTimes(2);
    });

    it('deve chamar repository com UUID correto', async () => {
      // Arrange
      const validUuid = 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';
      userRepository.toggleActive.mockResolvedValue(mockActiveUser);

      // Act
      await useCase.execute(validUuid, mockCurrentUser);

      // Assert
      expect(userRepository.toggleActive).toHaveBeenCalledWith(
        validUuid,
        mockCurrentUser,
      );
    });
  });
});
