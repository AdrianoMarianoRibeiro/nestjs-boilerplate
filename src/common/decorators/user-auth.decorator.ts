import {
  createParamDecorator,
  ExecutionContext,
  HttpStatus,
} from '@nestjs/common';
import { UserEntity } from '../../modules/users/entities/user.entity';
import { CustomException } from '../exceptions/custom.exception';

/**
 * Decorator para obter o usuário autenticado com todas as suas relações.
 *
 * Este decorator extrai o usuário autenticado do contexto da requisição,
 * incluindo suas relações com:
 * - Roles (Perfis de acesso)
 * - Permissions (Permissões de cada role)
 * - CustomerLicense (Licença do cliente)
 * - Licenses (Licenças ativas)
 *
 * @throws CustomException - Lança exceção UNAUTHORIZED se o usuário não estiver autenticado
 *
 * @example
 * // Uso em controller
 * @Get('profile')
 * async getProfile(@AuthUser() user: UserEntity) {
 *   return {
 *     name: user.name,
 *     login: user.login,
 *     roles: user.roles?.map(role => role.name),
 *     customerLicense: user.customerLicense?.name,
 *   };
 * }
 *
 * @returns {UserEntity} O usuário autenticado com todas as relações
 */
export const AuthUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): UserEntity => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user as UserEntity;

    if (!user) {
      throw new CustomException({
        message: 'Atenção!',
        statusCode: HttpStatus.UNAUTHORIZED,
        data: 'Usuário não autenticado. Por favor, faça login para acessar este recurso.',
      });
    }

    return user;
  },
);

/**
 * Decorator para obter o usuário autenticado de forma opcional.
 *
 * Este decorator extrai o usuário autenticado do contexto da requisição,
 * mas retorna `undefined` se o usuário não estiver autenticado.
 *
 * Útil para rotas que podem funcionar tanto com quanto sem autenticação,
 * ou para rotas públicas que precisam do contexto do usuário quando disponível.
 *
 * @example
 * // Uso em rota pública que pode usar o usuário logado
 * @Public()
 * @Post()
 * async create(
 *   @Body() dto: CreateDto,
 *   @OptionalAuthUser() currentUser?: UserEntity
 * ) {
 *   // Se currentUser existe, usa sua licença
 *   // Se não existe, cria sem licença
 * }
 *
 * @returns {UserEntity | undefined} O usuário autenticado ou undefined
 */
export const OptionalAuthUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): UserEntity | undefined => {
    const request = ctx.switchToHttp().getRequest();
    return request.user as UserEntity | undefined;
  },
);
