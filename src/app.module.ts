import { Module } from '@nestjs/common';
import { AuthModule } from '@/common/auth/auth.module';
import { CaslModule } from '@/common/casl/casl.module';
import { CryptographyModule } from '@/common/cryptography/cryptography.module';
import { EnvModule } from '@/common/env/env.module';
import { DatabaseModule } from '@/database/database.module';

@Module({
  imports: [
    EnvModule,
    DatabaseModule,
    AuthModule,
    CaslModule,
    CryptographyModule,
  ],
})
export class AppModule {}
