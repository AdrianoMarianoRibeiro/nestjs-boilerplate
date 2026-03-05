import { Injectable } from "@nestjs/common";
import { TokenBlacklistService } from "@/common/auth/token-blacklist.service";

interface LogoutUseCaseRequest {
  accessToken: string;
  refreshToken?: string;
}

@Injectable()
export class LogoutUseCase {
  constructor(private readonly tokenBlacklist: TokenBlacklistService) {}

  async execute({
    accessToken,
    refreshToken,
  }: LogoutUseCaseRequest): Promise<void> {
    await this.tokenBlacklist.addToBlacklist(accessToken);

    if (refreshToken) {
      await this.tokenBlacklist.addToBlacklist(refreshToken);
    }
  }
}
