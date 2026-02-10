import { HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { JwtService } from '@nestjs/jwt';
import { RoleEntity } from '../../users/entities/role.entity';
import { LicenseRepository } from '../../license/repositories/license.repository';
import { UserEntity } from '../../users/entities/user.entity';

export interface LoginResult {
  user: {
    id: string;
    name: string;
    expiresAt: Date | null;
  };
  menu: {
    cashier: boolean;
    administrativeArea: boolean;
  };
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class LoginUseCase {
  constructor(
    private readonly jwtService: JwtService,
    private readonly licenseRepository: LicenseRepository,
    private readonly configService: ConfigService,
  ) {}

  async execute(user: UserEntity): Promise<LoginResult> {
    const license = await this.licenseRepository.findValidByUserUuid(user.uuid);

    if (!license) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.FORBIDDEN,
        data: 'Sua licença expirou ou não é válida para este usuário. Por favor, ative uma nova licença.',
      });
    }

    const payload = {
      login: user.login,
      sub: user.uuid,
      roles: user.roles?.map((role) => role.name) || [],
    };

    // Simple menu logic based on roles
    const roles = user.roles?.map((role: RoleEntity) => role.name) || [];
    const isAdmin = roles.includes('ADMIN') || roles.includes('MANAGER');
    const isCashier = roles.includes('CASHIER') || isAdmin;

    return {
      user: {
        id: user.uuid,
        name: user.name,
        expiresAt: license?.expiresAt ?? null,
      },
      menu: {
        cashier: isCashier,
        administrativeArea: isAdmin,
      },
      accessToken: await this.jwtService.signAsync(payload),
      refreshToken: await this.jwtService.signAsync(payload, {
        expiresIn: (this.configService.get<string>('JWT_REFRESH_EXPIRES_IN') ||
          '30d') as any,
      }),
    };
  }
}
