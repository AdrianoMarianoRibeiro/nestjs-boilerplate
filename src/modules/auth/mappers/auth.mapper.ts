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
        expiresAt:
          authResult.user.expiresAt instanceof Date
            ? authResult.user.expiresAt.toISOString()
            : authResult.user.expiresAt,
      },
      menu: {
        cashier: authResult.menu.cashier,
        administrativeArea: authResult.menu.administrativeArea,
      },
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
