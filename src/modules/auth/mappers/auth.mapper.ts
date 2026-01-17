import { LoginResult } from '../use-cases/login.use-case';
import { HateoasUtil } from '../../../common/utils/hateoas.util';

export abstract class AuthMapper {
  static toResponse(authResult: LoginResult) {
    const apiPrefix = process.env.API_PREFIX || 'api/v1';
    const baseUrl = process.env.BACKEND_URL_BASE || 'http://localhost:3335';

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
        href: `${baseUrl}/${apiPrefix}/auth/logout`,
        description: 'Fazer logout',
      },
    ]);
  }
}
