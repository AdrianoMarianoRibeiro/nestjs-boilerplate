import { describe, it, expect, beforeEach } from "vitest";
import { JwtStrategy } from "./jwt.strategy";
import { makeFakeEnvService } from "../../../test/env/fake-env.service";

describe("JwtStrategy", () => {
  let sut: JwtStrategy;

  beforeEach(() => {
    const env = makeFakeEnvService({
      JWT_PUBLIC_KEY: Buffer.from("public-key-content").toString("base64"),
    });
    sut = new JwtStrategy(env as any);
  });

  it("should be able to return parsed payload when valid", async () => {
    const payload = {
      sub: "550e8400-e29b-41d4-a716-446655440000",
      role: "admin",
    };
    const result = await sut.validate(payload as any);
    expect(result).toEqual(payload);
  });

  it("should be able to throw when payload is invalid (sub not uuid)", async () => {
    const payload = { sub: "not-a-uuid", role: "admin" };
    await expect(sut.validate(payload as any)).rejects.toThrow();
  });

  it("should be able to throw when payload is missing required fields", async () => {
    await expect(sut.validate({} as any)).rejects.toThrow();
  });
});
