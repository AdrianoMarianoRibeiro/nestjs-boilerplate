import { HateoasUtil } from '../../../common/utils/hateoas.util';
import { LoginResult } from '../use-cases/login.use-case';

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
}
