import { Module } from "@nestjs/common";
import { DatabaseModule } from "@/database/database.module";
import { CryptographyModule } from "@/common/cryptography/cryptography.module";
import { CaslModule } from "@/common/casl/casl.module";
import { AuthenticateUseCase } from "@/use-cases/authenticate.use-case";

@Module({
  imports: [CaslModule, CryptographyModule, DatabaseModule],
  providers: [AuthenticateUseCase],
})
export class HttpModule {}
