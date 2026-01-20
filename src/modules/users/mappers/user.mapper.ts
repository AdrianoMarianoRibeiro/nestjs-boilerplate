import { HateoasUtil } from '../../../common/utils/hateoas.util';
import { UserEntity } from '../entities/user.entity';

export abstract class UserMapper {
  static toResponse(user: UserEntity) {
    const { password, id, ...userResponse } = user;
    void password;
    void id;
    return HateoasUtil.format(userResponse, [
      {
        rel: 'self',
        href: `/users/${user.uuid}`,
        method: 'GET',
        description: 'Visualizar usuário',
      },
      {
        rel: 'update',
        href: `/users/${user.uuid}`,
        method: 'PUT',
        description: 'Atualizar usuário',
      },
      {
        rel: 'delete',
        href: `/users/${user.uuid}`,
        method: 'DELETE',
        description: 'Deletar usuário',
      },
    ]);
  }

  static toCollectionResponse(users: UserEntity[]) {
    const formattedUsers = users.map((user) => {
      const { password, id, ...userResponse } = user;
      void password;
      void id;
      return userResponse;
    });
    return HateoasUtil.format(formattedUsers, []);
  }

  static toLinksDefault() {
    return HateoasUtil.format({}, [
      {
        rel: 'create',
        href: `/users`,
        method: 'POST',
        description: 'Criar novo usuário',
      },
    ]);
  }
}
