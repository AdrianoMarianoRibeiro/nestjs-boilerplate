import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { EnvModule } from "@/common/env/env.module";
import { EnvService } from "@/common/env/env.service";
import { BcryptHasher } from "./bcrypt/bcrypt-hasher";
import { Encrypter } from "./encrypter";
import { HashComparer } from "./hash-comparer";
import { HashGenerator } from "./hash-generator";
import { JwtEncrypter } from "./jwt/jwt-encrypter";

@Module({
  imports: [
    EnvModule,
    JwtModule.registerAsync({
      imports: [EnvModule],
      inject: [EnvService],
      useFactory(env: EnvService) {
        return {
          signOptions: { algorithm: "RS256" },
          privateKey: Buffer.from(env.get("JWT_PRIVATE_KEY"), "base64"),
          publicKey: Buffer.from(env.get("JWT_PUBLIC_KEY"), "base64"),
        };
      },
    }),
  ],
  providers: [
    { provide: Encrypter, useClass: JwtEncrypter },
    { provide: HashComparer, useClass: BcryptHasher },
    { provide: HashGenerator, useClass: BcryptHasher },
  ],
  exports: [Encrypter, HashComparer, HashGenerator, JwtModule],
})
export class CryptographyModule {}
