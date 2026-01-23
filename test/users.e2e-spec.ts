import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, HttpStatus, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { UsersModule } from '../src/modules/users/users.module';
import { PrismaModule } from '../src/common/prisma/prisma.module';
import { PrismaService } from '../src/common/prisma/prisma.service';
import { UserRole } from '../src/modules/users/dto/create-user.dto';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { BcryptService } from '../src/modules/auth/service/bcrypt.service';
import { ConfigModule } from '@nestjs/config';

describe('UserController (E2E)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let jwtService: JwtService;
  let bcryptService: BcryptService;
  let adminToken: string;
  let testUserUuid: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
        }),
        JwtModule.register({
          secret: 'test-secret-key',
          signOptions: { expiresIn: '1h' },
        }),
        PrismaModule,
        UsersModule,
      ],
      providers: [BcryptService],
    }).compile();

    app = moduleFixture.createNestApplication();

    // Aplicar pipes de validação globalmente
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();

    prisma = moduleFixture.get<PrismaService>(PrismaService);
    jwtService = moduleFixture.get<JwtService>(JwtService);
    bcryptService = moduleFixture.get<BcryptService>(BcryptService);

    // Limpar dados existentes antes de iniciar os testes
    await prisma.userRole.deleteMany({});
    await prisma.user.deleteMany({
      where: {
        login: {
          contains: 'test',
        },
      },
    });
    // Delete role permissions before deleting roles (foreign key constraint)
    await prisma.rolePermission.deleteMany({
      where: {
        role: {
          name: 'ADMIN',
        },
      },
    });
    await prisma.role.deleteMany({
      where: {
        name: 'ADMIN',
      },
    });

    // Criar um usuário admin para os testes
    const hashedPassword = await bcryptService.hash('admin123');
    const adminUser = await prisma.user.create({
      data: {
        name: 'Admin Test',
        login: 'admin.test',
        password: hashedPassword,
        isActive: true,
        roles: {
          create: {
            role: {
              create: { name: 'ADMIN' },
            },
          },
        },
      },
    });

    // Gerar token JWT para o admin
    adminToken = jwtService.sign({
      sub: adminUser.uuid,
      login: adminUser.login,
    });
  });

  afterAll(async () => {
    // Limpar dados de teste
    await prisma.userRole.deleteMany({});
    await prisma.user.deleteMany({
      where: {
        login: {
          contains: 'test',
        },
      },
    });
    // Delete role permissions before deleting roles (foreign key constraint)
    await prisma.rolePermission.deleteMany({
      where: {
        role: {
          name: 'ADMIN',
        },
      },
    });
    await prisma.role.deleteMany({
      where: {
        name: 'ADMIN',
      },
    });
    await prisma.$disconnect();
    await app.close();
  });

  describe('/users (POST)', () => {
    it('deve criar um novo usuário com sucesso', async () => {
      const createUserDto = {
        name: 'João Test',
        login: 'joao.test',
        password: 'password123',
        role: UserRole.OPERATOR,
      };

      const response = await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(createUserDto)
        .expect(HttpStatus.CREATED);

      expect(response.body).toHaveProperty('uuid');
      expect(response.body.name).toBe(createUserDto.name);
      expect(response.body.login).toBe(createUserDto.login);
      expect(response.body).not.toHaveProperty('password');
      expect(response.body).toHaveProperty('_links');

      testUserUuid = response.body.uuid;
    });

    it('deve retornar erro 409 ao criar usuário com login duplicado', async () => {
      const createUserDto = {
        name: 'João Test Duplicado',
        login: 'joao.test',
        password: 'password123',
        role: UserRole.OPERATOR,
      };

      await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(createUserDto)
        .expect(HttpStatus.CONFLICT);
    });

    it('deve retornar erro 422 ao criar usuário sem nome', async () => {
      const createUserDto = {
        login: 'usuario.sem.nome',
        password: 'password123',
        role: UserRole.OPERATOR,
      };

      await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(createUserDto)
        .expect(HttpStatus.UNPROCESSABLE_ENTITY);
    });

    it('deve retornar erro 422 ao criar usuário sem login', async () => {
      const createUserDto = {
        name: 'Usuário Sem Login',
        password: 'password123',
        role: UserRole.OPERATOR,
      };

      await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(createUserDto)
        .expect(HttpStatus.UNPROCESSABLE_ENTITY);
    });

    it('deve retornar erro 400 ao criar usuário com senha muito curta (validação de tamanho mínimo)', async () => {
      const createUserDto = {
        name: 'Usuário Senha Curta',
        login: 'usuario.senha.curta',
        password: '123',
        role: UserRole.OPERATOR,
      };

      await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(createUserDto)
        .expect(HttpStatus.BAD_REQUEST);
    });
  });

  describe('/users (GET)', () => {
    it('deve retornar lista paginada de usuários', async () => {
      const response = await request(app.getHttpServer())
        .get('/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('statusCode', HttpStatus.OK);
      expect(response.body).toHaveProperty('message');
      expect(response.body.data).toHaveProperty('items');
      expect(response.body.data).toHaveProperty('meta');
      expect(response.body.data).toHaveProperty('_links');
      expect(Array.isArray(response.body.data.items)).toBe(true);
    });

    it('deve retornar lista paginada com page e limit customizados', async () => {
      const response = await request(app.getHttpServer())
        .get('/users?page=1&limit=5')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(HttpStatus.OK);

      expect(response.body.data.meta.page).toBe(1);
      expect(response.body.data.meta.limit).toBe(5);
    });

    it('deve retornar lista filtrada por busca', async () => {
      const response = await request(app.getHttpServer())
        .get('/users?search=Admin')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(HttpStatus.OK);

      expect(response.body.data.items).toBeDefined();
    });
  });

  describe('/users/:uuid (GET)', () => {
    it('deve retornar um usuário específico', async () => {
      const response = await request(app.getHttpServer())
        .get(`/users/${testUserUuid}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('uuid', testUserUuid);
      expect(response.body).toHaveProperty('name');
      expect(response.body).toHaveProperty('login');
      expect(response.body).not.toHaveProperty('password');
      expect(response.body).toHaveProperty('_links');
    });

    it('deve retornar erro 404 ao buscar usuário inexistente', async () => {
      const fakeUuid = '00000000-0000-0000-0000-000000000000';

      await request(app.getHttpServer())
        .get(`/users/${fakeUuid}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(HttpStatus.NOT_FOUND);
    });
  });

  describe('/users/:uuid (PUT)', () => {
    it('deve atualizar um usuário com sucesso', async () => {
      const updateUserDto = {
        name: 'João Test Atualizado',
      };

      const response = await request(app.getHttpServer())
        .put(`/users/${testUserUuid}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(updateUserDto)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('uuid', testUserUuid);
      expect(response.body.name).toBe(updateUserDto.name);
      expect(response.body).not.toHaveProperty('password');
      expect(response.body).toHaveProperty('_links');
    });

    it('deve atualizar múltiplos campos do usuário', async () => {
      const updateUserDto = {
        name: 'João Test Multi Update',
        login: 'joao.test.updated',
      };

      const response = await request(app.getHttpServer())
        .put(`/users/${testUserUuid}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(updateUserDto)
        .expect(HttpStatus.OK);

      expect(response.body.name).toBe(updateUserDto.name);
      expect(response.body.login).toBe(updateUserDto.login);
    });
  });

  describe('/users/:uuid/toggle-active (PATCH)', () => {
    it('deve alternar status ativo do usuário', async () => {
      // Primeiro, obter o estado atual
      const currentUser = await request(app.getHttpServer())
        .get(`/users/${testUserUuid}`)
        .set('Authorization', `Bearer ${adminToken}`);

      const currentStatus = currentUser.body.isActive;

      // Alternar o status
      const response = await request(app.getHttpServer())
        .patch(`/users/${testUserUuid}/toggle-active`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(HttpStatus.OK);

      expect(response.body).toHaveProperty('uuid', testUserUuid);
      expect(response.body.isActive).toBe(!currentStatus);
    });

    it('deve retornar erro 404 ao alternar status de usuário inexistente', async () => {
      const fakeUuid = '00000000-0000-0000-0000-000000000000';

      await request(app.getHttpServer())
        .patch(`/users/${fakeUuid}/toggle-active`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(HttpStatus.NOT_FOUND);
    });
  });

  describe('/users/:uuid (DELETE)', () => {
    it('deve deletar um usuário (soft delete)', async () => {
      await request(app.getHttpServer())
        .delete(`/users/${testUserUuid}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(HttpStatus.NO_CONTENT);
    });

    it('deve retornar erro 404 ao buscar usuário deletado', async () => {
      await request(app.getHttpServer())
        .get(`/users/${testUserUuid}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(HttpStatus.NOT_FOUND);
    });

    it('deve retornar erro 404 ao deletar usuário inexistente', async () => {
      const fakeUuid = '00000000-0000-0000-0000-000000000000';

      await request(app.getHttpServer())
        .delete(`/users/${fakeUuid}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(HttpStatus.NOT_FOUND);
    });
  });

  describe('Testes de autenticação', () => {
    it('deve retornar erro 401 ao acessar sem token', async () => {
      await request(app.getHttpServer())
        .get('/users')
        .expect(HttpStatus.UNAUTHORIZED);
    });

    it('deve retornar erro 401 ao acessar com token inválido', async () => {
      await request(app.getHttpServer())
        .get('/users')
        .set('Authorization', 'Bearer token-invalido')
        .expect(HttpStatus.UNAUTHORIZED);
    });
  });
});
