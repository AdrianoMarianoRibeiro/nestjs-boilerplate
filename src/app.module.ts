import { Module } from "@nestjs/common";
import { EnvModule } from "@/common/env/env.module";
import { HttpModule } from "@/http/http.module";
import { AuthModule } from "@/common/auth/auth.module";

@Module({
  imports: [EnvModule, AuthModule, HttpModule],
})
export class AppModule {}
