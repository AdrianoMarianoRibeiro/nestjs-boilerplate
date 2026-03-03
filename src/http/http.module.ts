import { Module } from "@nestjs/common";
import { EnvModule } from "@/common/env/env.module";
import { CryptographyModule } from "@/common/cryptography/cryptography.module";
import { CaslModule } from "@/common/casl/casl.module";
import { DatabaseModule } from "@/database/database.module";
import { AuthenticateUseCase } from "@/use-cases/authenticate.use-case";
import { AuthenticateController } from "./controllers/authenticate.controller";
import { UsersController } from "./controllers/users.controller";

@Module({
  imports: [EnvModule, CaslModule, CryptographyModule, DatabaseModule],
  controllers: [AuthenticateController, UsersController],
  providers: [AuthenticateUseCase],
})
export class HttpModule {}
