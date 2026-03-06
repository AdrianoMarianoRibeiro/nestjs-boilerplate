import { HttpStatus } from '@nestjs/common';
import { ResponseApiMapper } from '../../../common/mappers/response-api.mapper';
import { HateoasUtil } from '../../../common/utils/hateoas.util';
import { ILoginResult } from '../interfaces';
import { LogoutResult } from '../interfaces/logout-result.interface';

export abstract class AuthMapper {
  static toResponse(authResult: ILoginResult) {
    const loginData = {
      user: {
        uuid: authResult.user.id,
        name: authResult.user.name,
        expiresAt: undefined,
      },
      menu: {
        dashboard: authResult.menu.dashboard,
        sales: authResult.menu.sales,
        products: authResult.menu.products,
        categories: authResult.menu.categories,
        stock: authResult.menu.stock,
        clients: authResult.menu.clients,
        users: authResult.menu.users,
        reports: authResult.menu.reports,
        box: authResult.menu.box,
        accountsReceivable: authResult.menu.accountsReceivable,
        license: authResult.menu.license,
        settings: authResult.menu.settings,
      },
      licenses: authResult.licenses.map((license) => ({
        id: license.id,
        name: license.name,
        expiresAt:
          license.expiresAt instanceof Date
            ? license.expiresAt.toISOString()
            : license.expiresAt,
      })),
      cashier: authResult.cashier,
      accessToken: authResult.accessToken,
      refreshToken: authResult.refreshToken,
    };

    return HateoasUtil.format(loginData, [
      {
        rel: 'logout',
        type: 'POST',
        href: `/auth/logout`,
        description: 'Fazer logout',
      },
    ]);
  }

  static toLogoutResponse(logoutResult: LogoutResult) {
    const logoutData = {
      message: logoutResult.message,
      loggedOutAt: logoutResult.loggedOutAt.toISOString(),
      tokenExpiry: logoutResult.tokenExpiry.toISOString(),
    };

    return ResponseApiMapper.toResponse({
      statusCode: HttpStatus.OK,
      message: 'Operação realizada com sucesso!',
      data: logoutData,
    });
  }
}
