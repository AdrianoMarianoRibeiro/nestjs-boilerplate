import { Test, TestingModule } from '@nestjs/testing';
import { HttpStatus } from '@nestjs/common';
import { CreateUserUseCase } from './create-user.use-case';
import { UserRepository } from '../repositories/user.repository';
import { BcryptService } from '../../auth/service/bcrypt.service';
import { CreateUserDto, UserRole } from '../dto/create-user.dto';
import { UserEntity } from '../entities/user.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';

describe('CreateUserUseCase', () => {
  let useCase: CreateUserUseCase;
  let userRepository: jest.Mocked<UserRepository>;
  let bcryptService: jest.Mocked<BcryptService>;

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
      findByLogin: jest.fn(),
      create: jest.fn(),
    };

    const mockBcryptService = {
      hash: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateUserUseCase,
        {
          provide: UserRepository,
          useValue: mockUserRepository,
        },
        {
          provide: BcryptService,
          useValue: mockBcryptService,
        },
      ],
    }).compile();

    useCase = module.get<CreateUserUseCase>(CreateUserUseCase);
    userRepository = module.get(UserRepository);
    bcryptService = module.get(BcryptService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('execute', () => {
    it('deve criar um novo usuário com sucesso', async () => {
      // Arrange
      const createUserDto: CreateUserDto = {
        name: 'João Silva',
        login: 'joao.silva',
        password: 'password123',
        role: UserRole.OPERATOR,
      };

      userRepository.findByLogin.mockResolvedValue(null);
      bcryptService.hash.mockResolvedValue('hashedPassword');
      userRepository.create.mockResolvedValue(mockUserEntity);

      // Act
      const result = await useCase.execute(createUserDto, mockCurrentUser);

      // Assert
      expect(userRepository.findByLogin).toHaveBeenCalledWith(
        createUserDto.login,
      );
      expect(bcryptService.hash).toHaveBeenCalledWith(createUserDto.password);
      expect(userRepository.create).toHaveBeenCalledWith({
        ...createUserDto,
        password: 'hashedPassword',
        customerLicenseId: mockCurrentUser.customerLicenseId,
      });
      expect(result).toEqual(mockUserEntity);
    });

    it('deve criar um novo usuário sem currentUser (customerLicenseId undefined)', async () => {
      // Arrange
      const createUserDto: CreateUserDto = {
        name: 'João Silva',
        login: 'joao.silva',
        password: 'password123',
        role: UserRole.ADMIN,
      };

      userRepository.findByLogin.mockResolvedValue(null);
      bcryptService.hash.mockResolvedValue('hashedPassword');
      userRepository.create.mockResolvedValue(mockUserEntity);

      // Act
      const result = await useCase.execute(createUserDto);

      // Assert
      expect(userRepository.findByLogin).toHaveBeenCalledWith(
        createUserDto.login,
      );
      expect(bcryptService.hash).toHaveBeenCalledWith(createUserDto.password);
      expect(userRepository.create).toHaveBeenCalledWith({
        ...createUserDto,
        password: 'hashedPassword',
        customerLicenseId: undefined,
      });
      expect(result).toEqual(mockUserEntity);
    });

    it('deve lançar CustomException quando o login já existe', async () => {
      // Arrange
      const createUserDto: CreateUserDto = {
        name: 'João Silva',
        login: 'joao.silva',
        password: 'password123',
        role: UserRole.OPERATOR,
      };

      userRepository.findByLogin.mockResolvedValue(mockUserEntity);

      // Act & Assert
      await expect(
        useCase.execute(createUserDto, mockCurrentUser),
      ).rejects.toThrow(CustomException);

      await expect(
        useCase.execute(createUserDto, mockCurrentUser),
      ).rejects.toMatchObject({
        message: 'Atenção!',
        statusCode: HttpStatus.CONFLICT,
        data: 'Usuário com este login já existe',
      });

      expect(userRepository.findByLogin).toHaveBeenCalledWith(
        createUserDto.login,
      );
      expect(bcryptService.hash).not.toHaveBeenCalled();
      expect(userRepository.create).not.toHaveBeenCalled();
    });

    it('deve propagar erros do repository', async () => {
      // Arrange
      const createUserDto: CreateUserDto = {
        name: 'João Silva',
        login: 'joao.silva',
        password: 'password123',
        role: UserRole.OPERATOR,
      };

      const error = new Error('Database error');
      userRepository.findByLogin.mockResolvedValue(null);
      bcryptService.hash.mockResolvedValue('hashedPassword');
      userRepository.create.mockRejectedValue(error);

      // Act & Assert
      await expect(
        useCase.execute(createUserDto, mockCurrentUser),
      ).rejects.toThrow('Database error');
    });

    it('deve propagar erros do bcrypt service', async () => {
      // Arrange
      const createUserDto: CreateUserDto = {
        name: 'João Silva',
        login: 'joao.silva',
        password: 'password123',
        role: UserRole.OPERATOR,
      };

      const error = new Error('Hashing error');
      userRepository.findByLogin.mockResolvedValue(null);
      bcryptService.hash.mockRejectedValue(error);

      // Act & Assert
      await expect(
        useCase.execute(createUserDto, mockCurrentUser),
      ).rejects.toThrow('Hashing error');

      expect(userRepository.create).not.toHaveBeenCalled();
    });
  });
});
