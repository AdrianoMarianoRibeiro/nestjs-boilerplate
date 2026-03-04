import { describe, it, expect, beforeEach, vi } from "vitest";
import { AuthenticateController } from "./authenticate.controller";
import { AuthenticateUseCase } from "@/use-cases/v1/auth/authenticate.use-case";
import { EnvService } from "@/common/env/env.service";
import { FastifyReply } from "fastify";

describe("AuthenticateController", () => {
  let sut: AuthenticateController;
  let authenticateUseCase: AuthenticateUseCase;
  let env: EnvService;

  beforeEach(() => {
    authenticateUseCase = {
      execute: vi.fn().mockResolvedValue({
        accessToken: "access-token",
        refreshToken: "refresh-token",
      }),
    } as unknown as AuthenticateUseCase;
    env = {
      get: vi.fn((key: string) =>
        key === "NODE_ENV" ? "development" : undefined,
      ),
    } as unknown as EnvService;
    sut = new AuthenticateController(env, authenticateUseCase);
  });

  it("should call use case and return accessToken and set refreshToken cookie", async () => {
    const setCookie = vi.fn();
    const res = {
      setCookie,
      passthrough: true,
    } as unknown as FastifyReply;

    const result = await sut.handle(
      { email: "a@b.com", password: "secret" },
      res,
    );

    expect(authenticateUseCase.execute).toHaveBeenCalledWith({
      email: "a@b.com",
      password: "secret",
    });
    expect(result).toEqual({ accessToken: "access-token" });
    expect(setCookie).toHaveBeenCalledWith("refreshToken", "refresh-token", {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      maxAge: 1000 * 60 * 60 * 24 * 7,
    });
  });

  it("should set secure cookie when NODE_ENV is production", async () => {
    vi.mocked(env.get).mockImplementation((key: string) =>
      key === "NODE_ENV" ? "production" : undefined,
    );
    const setCookie = vi.fn();
    const res = { setCookie } as any;

    await sut.handle({ email: "a@b.com", password: "secret" }, res);

    expect(setCookie).toHaveBeenCalledWith(
      "refreshToken",
      "refresh-token",
      expect.objectContaining({ secure: true }),
    );
  });
});
