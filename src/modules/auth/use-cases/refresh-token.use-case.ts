import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserRepository } from '../../users/repositories/user.repository';
import { LoginUseCase } from './login.use-case';

@Injectable()
export class RefreshTokenUseCase {
  constructor(
    private readonly jwtService: JwtService,
    private readonly userRepository: UserRepository,
    private readonly loginUseCase: LoginUseCase,
  ) {}

  async execute(token: string): Promise<{ accessToken: string }> {
    try {
      const payload = this.jwtService.verify(token);
      const user = await this.userRepository.findByUuid(payload.sub);
      if (!user) {
        throw new UnauthorizedException();
      }
      return this.loginUseCase.execute(user);
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }
}
