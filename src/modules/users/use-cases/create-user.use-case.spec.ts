import { Test, TestingModule } from '@nestjs/testing';
import { HttpStatus } from '@nestjs/common';
import { CreateUserUseCase } from './create-user.use-case';
import { UserRepository } from '../repositories/user.repository';
import { BcryptService } from '../../auth/service/bcrypt.service';
import { CustomerLicenseRepository } from '../../customer-license/repositories/customer-license.repository';
import { CreateUserDto, UserRole } from '../dto/create-user.dto';
import { UserEntity } from '../entities/user.entity';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { CustomerLicenseEntity } from '../../customer-license/entities/customer-license.entity';

const MOCK_LICENSE_UUID = '123e4567-e89b-12d3-a456-426614174002';
const MOCK_LICENSE_ID = BigInt(1);

describe('CreateUserUseCase', () => {
  let useCase: CreateUserUseCase;
  let userRepository: jest.Mocked<UserRepository>;
  let bcryptService: jest.Mocked<BcryptService>;
  let customerLicenseRepository: jest.Mocked<CustomerLicenseRepository>;

  const mockLicenseEntity = new CustomerLicenseEntity({
    id: MOCK_LICENSE_ID,
    uuid: MOCK_LICENSE_UUID,
    name: 'Licença Teste',
    document: '00.000.000/0001-00',
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
  });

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

    const mockCustomerLicenseRepository = {
      findManyByUserUuid: jest.fn().mockResolvedValue([mockLicenseEntity]),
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
        {
          provide: CustomerLicenseRepository,
          useValue: mockCustomerLicenseRepository,
        },
      ],
    }).compile();

    useCase = module.get<CreateUserUseCase>(CreateUserUseCase);
    userRepository = module.get(UserRepository);
    bcryptService = module.get(BcryptService);
    customerLicenseRepository = module.get(CustomerLicenseRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('execute', () => {
    it('deve criar um novo usuário com sucesso', async () => {
      const createUserDto: CreateUserDto = {
        name: 'João Silva',
        login: 'joao.silva',
        password: 'password123',
        role: UserRole.OPERATOR,
        customerLicenseUuids: [MOCK_LICENSE_UUID],
      };

      userRepository.findByLogin.mockResolvedValue(null);
      bcryptService.hash.mockResolvedValue('hashedPassword');
      userRepository.create.mockResolvedValue(mockUserEntity);

      const result = await useCase.execute(createUserDto, mockCurrentUser);

      expect(customerLicenseRepository.findManyByUserUuid).toHaveBeenCalledWith(
        mockCurrentUser.uuid,
      );
      expect(userRepository.findByLogin).toHaveBeenCalledWith(
        createUserDto.login,
      );
      expect(bcryptService.hash).toHaveBeenCalledWith(createUserDto.password);
      expect(userRepository.create).toHaveBeenCalledWith({
        ...createUserDto,
        password: 'hashedPassword',
        customerLicenseIds: [MOCK_LICENSE_ID],
      });
      expect(result).toEqual(mockUserEntity);
    });

    it('deve lançar quando o usuário não tem licenças', async () => {
      const createUserDto: CreateUserDto = {
        name: 'João Silva',
        login: 'joao.silva',
        password: 'password123',
        role: UserRole.ADMIN,
        customerLicenseUuids: [MOCK_LICENSE_UUID],
      };

      customerLicenseRepository.findManyByUserUuid.mockResolvedValue([]);
      userRepository.findByLogin.mockResolvedValue(null);

      await expect(
        useCase.execute(createUserDto, mockCurrentUser),
      ).rejects.toMatchObject({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Usuário não está associado a nenhuma licença de cliente',
      });

      expect(userRepository.create).not.toHaveBeenCalled();
    });

    it('deve lançar CustomException quando o login já existe', async () => {
      const createUserDto: CreateUserDto = {
        name: 'João Silva',
        login: 'joao.silva',
        password: 'password123',
        role: UserRole.OPERATOR,
        customerLicenseUuids: [MOCK_LICENSE_UUID],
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
      const createUserDto: CreateUserDto = {
        name: 'João Silva',
        login: 'joao.silva',
        password: 'password123',
        role: UserRole.OPERATOR,
        customerLicenseUuids: [MOCK_LICENSE_UUID],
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
      const createUserDto: CreateUserDto = {
        name: 'João Silva',
        login: 'joao.silva',
        password: 'password123',
        role: UserRole.OPERATOR,
        customerLicenseUuids: [MOCK_LICENSE_UUID],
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
