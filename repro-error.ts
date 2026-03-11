import { NestFactory } from '@nestjs/core';
import { AppModule } from './src/app.module';
import { UserRepository } from './src/modules/users/repositories/user.repository';
import { UserRole } from './src/modules/users/dto/create-user.dto';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const userRepository = app.get(UserRepository);

  try {
    console.log('Tentando criar usuário...');
    // Em uso normal, use o CreateUserUseCase (recebe customerLicenseUuids e resolve via licenças do current user)
    await userRepository.create({
      name: 'Reproduction User',
      login: 'repro_user_' + Date.now(),
      password: 'password123',
      role: UserRole.OPERATOR,
      // customerLicenseUuids: ['00000000-0000-0000-0000-000000000001'],
      customerLicenseIds: [BigInt(1)],
    });
    console.log('Usuário criado com sucesso!');
  } catch (error) {
    console.error('Erro ao criar usuário:');
    console.error(error);
  } finally {
    await app.close();
  }
}

bootstrap();
