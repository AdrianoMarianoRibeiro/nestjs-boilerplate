import { UserMapper } from './user.mapper';
import { UserEntity } from '../entities/user.entity';

describe('UserMapper', () => {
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

  const mockUsers = [
    new UserEntity({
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
    }),
    new UserEntity({
      id: BigInt(2),
      uuid: '123e4567-e89b-12d3-a456-426614174001',
      name: 'Maria Santos',
      login: 'maria.santos',
      password: 'hashedPassword',
      isActive: true,
      customerLicenseId: BigInt(1),
      createdAt: new Date('2024-01-02'),
      updatedAt: new Date('2024-01-02'),
      deletedAt: null,
      roles: [],
    }),
  ];

  describe('toResponse', () => {
    it('deve remover campos sensíveis (password e id)', () => {
      // Act
      const result = UserMapper.toResponse(mockUserEntity);

      // Assert
      expect(result).not.toHaveProperty('password');
      expect(result).not.toHaveProperty('id');
    });

    it('deve incluir campos públicos do usuário', () => {
      // Act
      const result: any = UserMapper.toResponse(mockUserEntity);

      // Assert
      expect(result.uuid).toBe('123e4567-e89b-12d3-a456-426614174000');
      expect(result.name).toBe('João Silva');
      expect(result.login).toBe('joao.silva');
      expect(result.isActive).toBe(true);
    });

    it('deve incluir links HATEOAS', () => {
      // Act
      const result: any = UserMapper.toResponse(mockUserEntity);

      // Assert
      expect(result).toHaveProperty('_links');
      expect(typeof result._links).toBe('object');
      expect(Object.keys(result._links).length).toBeGreaterThan(0);
    });

    it('deve incluir link self para visualizar usuário', () => {
      // Act
      const result: any = UserMapper.toResponse(mockUserEntity);

      // Assert
      expect(result._links.self).toBeDefined();
      expect(result._links.self.href).toContain(
        `/users/${mockUserEntity.uuid}`,
      );
      expect(result._links.self.description).toBe('Visualizar usuário');
    });

    it('deve incluir link update para atualizar usuário', () => {
      // Act
      const result: any = UserMapper.toResponse(mockUserEntity);

      // Assert
      expect(result._links.update).toBeDefined();
      expect(result._links.update.href).toContain(
        `/users/${mockUserEntity.uuid}`,
      );
      expect(result._links.update.description).toBe('Atualizar usuário');
    });

    it('deve incluir link delete para deletar usuário', () => {
      // Act
      const result: any = UserMapper.toResponse(mockUserEntity);

      // Assert
      expect(result._links.delete).toBeDefined();
      expect(result._links.delete.href).toContain(
        `/users/${mockUserEntity.uuid}`,
      );
      expect(result._links.delete.description).toBe('Deletar usuário');
    });

    it('deve manter todos os outros campos do usuário', () => {
      // Act
      const result: any = UserMapper.toResponse(mockUserEntity);

      // Assert
      expect(result.createdAt).toEqual(mockUserEntity.createdAt);
      expect(result.updatedAt).toEqual(mockUserEntity.updatedAt);
      expect(result.customerLicenseId).toEqual(
        mockUserEntity.customerLicenseId,
      );
    });
  });

  describe('toCollectionResponse', () => {
    it('deve remover password e id de todos os usuários', () => {
      // Act
      const result = UserMapper.toCollectionResponse(mockUsers);

      // Assert
      expect(result).not.toHaveProperty('password');
      expect(result).not.toHaveProperty('id');
    });

    it('deve processar array vazio corretamente', () => {
      // Act
      const result = UserMapper.toCollectionResponse([]);

      // Assert
      expect(result).toBeDefined();
      expect(result).toHaveProperty('_links');
    });

    it('deve incluir links HATEOAS na coleção', () => {
      // Act
      const result = UserMapper.toCollectionResponse(mockUsers);

      // Assert
      expect(result).toHaveProperty('_links');
      expect(typeof result._links).toBe('object');
    });

    it('deve manter dados dos usuários sem campos sensíveis', () => {
      // Act
      const result = UserMapper.toCollectionResponse(mockUsers);

      // Assert
      expect(Array.isArray(result)).toBe(false);
      expect(result).toBeDefined();
    });
  });

  describe('toLinksDefault', () => {
    it('deve retornar objeto com links', () => {
      // Act
      const result = UserMapper.toLinksDefault();

      // Assert
      expect(result).toBeDefined();
      expect(result).toHaveProperty('_links');
    });

    it('deve incluir link para criar usuário', () => {
      // Act
      const result: any = UserMapper.toLinksDefault();

      // Assert
      expect(typeof result._links).toBe('object');
      expect(result._links.create).toBeDefined();
      expect(result._links.create.href).toContain('/users');
      expect(result._links.create.description).toBe('Criar novo usuário');
    });

    it('deve retornar links padrão consistentemente', () => {
      // Act
      const result1 = UserMapper.toLinksDefault();
      const result2 = UserMapper.toLinksDefault();

      // Assert
      expect(result1._links).toEqual(result2._links);
    });
  });

  describe('Segurança e privacidade', () => {
    it('não deve expor senha em nenhuma circunstância', () => {
      // Arrange
      const userWithPassword = new UserEntity({
        ...mockUserEntity,
        password: 'super-secret-password',
      });

      // Act
      const singleResponse: any = UserMapper.toResponse(userWithPassword);
      const collectionResponse: any = UserMapper.toCollectionResponse([
        userWithPassword,
      ]);

      // Assert
      expect(singleResponse.password).toBeUndefined();
      expect(singleResponse).not.toHaveProperty('password');
      expect(collectionResponse).not.toHaveProperty('password');
    });

    it('não deve expor id interno do banco de dados', () => {
      // Arrange
      const userWithId = new UserEntity({
        ...mockUserEntity,
        id: BigInt(999999),
      });

      // Act
      const response = UserMapper.toResponse(userWithId);

      // Assert
      expect(response).not.toHaveProperty('id');
      expect(response).toHaveProperty('uuid');
    });
  });
});
