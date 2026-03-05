import { JwtSignOptions } from "@nestjs/jwt";
import { Encrypter } from "@/common/cryptography/encrypter";

export class FakeEncrypter implements Encrypter {
  async encrypt(
    payload: Record<string, unknown>,
    _options: JwtSignOptions,
  ): Promise<string> {
    return JSON.stringify(payload);
  }

  async verify(token: string): Promise<Record<string, unknown>> {
    return JSON.parse(token) as Record<string, unknown>;
  }
}
