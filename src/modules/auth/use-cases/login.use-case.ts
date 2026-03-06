import { HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { CustomException } from '../../../common/exceptions/custom.exception';
import { CashierRepository } from '../../cashier/repositories/cashier.repository';
import { LicenseRepository } from '../../license/repositories/license.repository';
import { RoleEntity } from '../../users/entities/role.entity';
import { UserEntity } from '../../users/entities/user.entity';
import { ILoginCashierResult, ILoginResult } from '../interfaces';

@Injectable()
export class LoginUseCase {
  constructor(
    private readonly jwtService: JwtService,
    private readonly licenseRepository: LicenseRepository,
    private readonly cashierRepository: CashierRepository,
    private readonly configService: ConfigService,
  ) {}

  async execute(user: UserEntity): Promise<ILoginResult> {
    const licenses = await this.licenseRepository.getLicensesByUserUuid(
      user.uuid,
    );

    if (licenses.length === 0) {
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
    const isCashier = roles.includes('OPERATOR') || isAdmin;

    const activeCashierSession =
      user.id && user.customerLicenseId
        ? await this.cashierRepository.findActiveSession(
            user.id,
            user.customerLicenseId,
          )
        : null;

    const cashier: ILoginCashierResult | null = activeCashierSession
      ? {
          uuid: activeCashierSession.uuid,
          status: activeCashierSession.status,
          openedAt: activeCashierSession.openedAt,
          openingBalance: activeCashierSession.openingBalance,
        }
      : null;

    // Agrupar licenças por CustomerLicense para retornar uma entrada por cliente
    const licenseByCustomer = new Map<
      string,
      { id: string; name: string; expiresAt: Date | null }
    >();

    for (const license of licenses as any[]) {
      const customerLicense = license.customerLicense as {
        uuid: string;
        name: string;
      } | null;
      if (!customerLicense) {
        continue;
      }

      const key = customerLicense.uuid;
      const current = licenseByCustomer.get(key);
      const expiresAt: Date | null = license.expiresAt ?? null;

      if (
        !current ||
        (expiresAt &&
          (!current.expiresAt ||
            expiresAt.getTime() > current.expiresAt.getTime()))
      ) {
        licenseByCustomer.set(key, {
          id: customerLicense.uuid,
          name: customerLicense.name,
          expiresAt,
        });
      }
    }

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload),
      this.jwtService.signAsync(payload, {
        expiresIn: (this.configService.get<string>('JWT_REFRESH_EXPIRES_IN') ||
          '30d') as any,
      }),
    ]);

    return {
      user: {
        id: user.uuid,
        name: user.name,
      },
      menu: {
        dashboard: isAdmin,
        sales: isCashier,
        products: isAdmin,
        categories: isAdmin,
        stock: isAdmin,
        clients: isAdmin,
        users: isAdmin,
        reports: isAdmin,
        box: isCashier,
        accountsReceivable: isCashier,
        license: isAdmin,
        settings: isAdmin,
      },
      licenses: Array.from(licenseByCustomer.values()),
      cashier,
      accessToken,
      refreshToken,
    };
  }
}
