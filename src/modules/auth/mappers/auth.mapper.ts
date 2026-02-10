import { HttpStatus } from '@nestjs/common';
import { HateoasUtil } from '../../../common/utils/hateoas.util';
import { ResponseApiMapper } from '../../../common/mappers/response-api.mapper';
import { LoginResult } from '../use-cases/login.use-case';
import { LogoutResult } from '../interfaces/logout-result.interface';

export abstract class AuthMapper {
  static toResponse(authResult: LoginResult) {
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
