import { describe, it, expect, beforeEach, vi } from "vitest";
import { LogoutController } from "./logout.controller";
import { LogoutUseCase } from "@/use-cases/v1/auth/logout.use-case";
import type { FastifyReply, FastifyRequest } from "fastify";

function makeLogoutUseCase(): LogoutUseCase {
  return {
    execute: vi.fn().mockResolvedValue(undefined),
  } as unknown as LogoutUseCase;
}

function makeRequest(
  authorization?: string,
  refreshToken?: string,
): FastifyRequest {
  return {
    headers: { authorization },
    cookies: refreshToken ? { refreshToken } : {},
  } as unknown as FastifyRequest;
}

function makeReply(): FastifyReply {
  return {
    clearCookie: vi.fn(),
  } as unknown as FastifyReply;
}

describe("LogoutController", () => {
  let sut: LogoutController;
  let logoutUseCase: LogoutUseCase;

  beforeEach(() => {
    logoutUseCase = makeLogoutUseCase();
    sut = new LogoutController(logoutUseCase);
  });

  it("should call use case with access token and refresh token, then clear cookie", async () => {
    const req = makeRequest("Bearer access-token", "refresh-token");
    const res = makeReply();

    await sut.handle(req, res);

    expect(logoutUseCase.execute).toHaveBeenCalledWith({
      accessToken: "access-token",
      refreshToken: "refresh-token",
    });
    expect(res.clearCookie).toHaveBeenCalledWith("refreshToken");
  });

  it("should call use case with only the access token when no refresh cookie is present", async () => {
    const req = makeRequest("Bearer access-token");
    const res = makeReply();

    await sut.handle(req, res);

    expect(logoutUseCase.execute).toHaveBeenCalledWith({
      accessToken: "access-token",
      refreshToken: undefined,
    });
    expect(res.clearCookie).toHaveBeenCalledWith("refreshToken");
  });

  it("should not call use case when there is no access token", async () => {
    const req = makeRequest(undefined, "refresh-token");
    const res = makeReply();

    await sut.handle(req, res);

    expect(logoutUseCase.execute).not.toHaveBeenCalled();
    expect(res.clearCookie).toHaveBeenCalledWith("refreshToken");
  });
});
