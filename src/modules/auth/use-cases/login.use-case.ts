import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserEntity } from '../../users/entities/user.entity';

@Injectable()
export class LoginUseCase {
  constructor(private readonly jwtService: JwtService) {}

  async execute(user: UserEntity): Promise<{ accessToken: string }> {
    const payload = {
      login: user.login,
      sub: user.uuid,
      roles: user.roles?.map((role) => role.name) || [],
    };

    return {
      accessToken: await this.jwtService.signAsync(payload),
    };
  }
}
