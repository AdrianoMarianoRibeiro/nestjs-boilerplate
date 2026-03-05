import { describe, it, expect, beforeEach, vi } from "vitest";
import { RefreshTokenController } from "./refresh-token.controller";
import { RefreshTokenUseCase } from "@/use-cases/v1/auth/refresh-token.use-case";
import { EnvService } from "@/common/env/env.service";
import type { FastifyReply, FastifyRequest } from "fastify";

function makeRefreshTokenUseCase(): RefreshTokenUseCase {
  return {
    execute: vi.fn().mockResolvedValue({
      accessToken: "new-access-token",
      refreshToken: "new-refresh-token",
    }),
  } as unknown as RefreshTokenUseCase;
}

function makeEnvService(nodeEnv = "development"): EnvService {
  return {
    get: vi.fn((key: string) => (key === "NODE_ENV" ? nodeEnv : "")),
  } as unknown as EnvService;
}

function makeRequest(refreshToken?: string): FastifyRequest {
  return {
    cookies: refreshToken ? { refreshToken } : {},
  } as unknown as FastifyRequest;
}

function makeReply(): FastifyReply {
  return {
    setCookie: vi.fn(),
  } as unknown as FastifyReply;
}

describe("RefreshTokenController", () => {
  let sut: RefreshTokenController;
  let refreshTokenUseCase: RefreshTokenUseCase;
  let env: EnvService;

  beforeEach(() => {
    refreshTokenUseCase = makeRefreshTokenUseCase();
    env = makeEnvService();
    sut = new RefreshTokenController(env, refreshTokenUseCase);
  });

  it("should return the new access token and set the new refresh cookie", async () => {
    const req = makeRequest("old-refresh-token");
    const res = makeReply();

    const result = await sut.handle(req, res);

    expect(refreshTokenUseCase.execute).toHaveBeenCalledWith({
      refreshToken: "old-refresh-token",
    });
    expect(result).toEqual({ accessToken: "new-access-token" });
    expect(res.setCookie).toHaveBeenCalledWith(
      "refreshToken",
      "new-refresh-token",
      {
        httpOnly: true,
        secure: false,
        sameSite: "strict",
        maxAge: 1000 * 60 * 60 * 24 * 7,
      },
    );
  });

  it("should set secure cookie when NODE_ENV is production", async () => {
    env = makeEnvService("production");
    sut = new RefreshTokenController(env, refreshTokenUseCase);

    const req = makeRequest("old-refresh-token");
    const res = makeReply();

    await sut.handle(req, res);

    expect(res.setCookie).toHaveBeenCalledWith(
      "refreshToken",
      "new-refresh-token",
      expect.objectContaining({ secure: true }),
    );
  });

  it("should pass undefined refresh token to use case when cookie is absent", async () => {
    const req = makeRequest();
    const res = makeReply();

    await sut.handle(req, res);

    expect(refreshTokenUseCase.execute).toHaveBeenCalledWith({
      refreshToken: undefined,
    });
  });
});
