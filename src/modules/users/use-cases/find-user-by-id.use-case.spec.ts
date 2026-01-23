import { Test, TestingModule } from '@nestjs/testing';
import { HttpStatus } from '@nestjs/common';
import { FindUserByUuidUseCase } from './find-user-by-id.use-case';
import { UserRepository } from '../repositories/user.repository';
import { UserEntity } from '../entities/user.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';

describe('FindUserByUuidUseCase', () => {
  let useCase: FindUserByUuidUseCase;
  let userRepository: jest.Mocked<UserRepository>;

  const mockUserEntity = new UserEntity({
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
      findByUuid: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FindUserByUuidUseCase,
        {
          provide: UserRepository,
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    useCase = module.get<FindUserByUuidUseCase>(FindUserByUuidUseCase);
    userRepository = module.get(UserRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('execute', () => {
    it('deve retornar um usuário quando encontrado', async () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      userRepository.findByUuid.mockResolvedValue(mockUserEntity);

      // Act
      const result = await useCase.execute(uuid, mockCurrentUser);

      // Assert
      expect(userRepository.findByUuid).toHaveBeenCalledWith(
        uuid,
        mockCurrentUser,
      );
      expect(result).toEqual(mockUserEntity);
    });

    it('deve retornar um usuário quando encontrado sem currentUser', async () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      userRepository.findByUuid.mockResolvedValue(mockUserEntity);

      // Act
      const result = await useCase.execute(uuid);

      // Assert
      expect(userRepository.findByUuid).toHaveBeenCalledWith(uuid, undefined);
      expect(result).toEqual(mockUserEntity);
    });

    it('deve lançar CustomException quando usuário não é encontrado', async () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174999';
      userRepository.findByUuid.mockResolvedValue(null);

      // Act & Assert
      await expect(useCase.execute(uuid, mockCurrentUser)).rejects.toThrow(
        CustomException,
      );

      await expect(
        useCase.execute(uuid, mockCurrentUser),
      ).rejects.toMatchObject({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: 'Usuário não encontrado',
      });

      expect(userRepository.findByUuid).toHaveBeenCalledWith(
        uuid,
        mockCurrentUser,
      );
    });

    it('deve lançar CustomException quando usuário não é encontrado sem currentUser', async () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174999';
      userRepository.findByUuid.mockResolvedValue(null);

      // Act & Assert
      await expect(useCase.execute(uuid)).rejects.toThrow(CustomException);

      await expect(useCase.execute(uuid)).rejects.toMatchObject({
        message: 'Atenção!',
        statusCode: HttpStatus.NOT_FOUND,
        data: 'Usuário não encontrado',
      });
    });

    it('deve propagar erros do repository', async () => {
      // Arrange
      const uuid = '123e4567-e89b-12d3-a456-426614174000';
      const error = new Error('Database error');
      userRepository.findByUuid.mockRejectedValue(error);

      // Act & Assert
      await expect(useCase.execute(uuid, mockCurrentUser)).rejects.toThrow(
        'Database error',
      );
    });

    it('deve buscar usuário com UUID válido', async () => {
      // Arrange
      const validUuid = 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';
      userRepository.findByUuid.mockResolvedValue(mockUserEntity);

      // Act
      await useCase.execute(validUuid, mockCurrentUser);

      // Assert
      expect(userRepository.findByUuid).toHaveBeenCalledWith(
        validUuid,
        mockCurrentUser,
      );
    });
  });
});
