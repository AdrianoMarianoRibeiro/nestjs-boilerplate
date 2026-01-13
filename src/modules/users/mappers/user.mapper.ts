import { UserEntity } from '../entities/user.entity';
import { HateoasUtil } from '../../../common/utils/hateoas.util';

export abstract class UserMapper {
  static toResponse(user: UserEntity) {
    const { password, ...userWithoutPassword } = user;
    void password;
    return HateoasUtil.format(userWithoutPassword, [
      { rel: 'self', href: `/users/${user.uuid}`, method: 'GET' },
      { rel: 'update', href: `/users/${user.uuid}`, method: 'PUT' },
      { rel: 'delete', href: `/users/${user.uuid}`, method: 'DELETE' },
    ]);
  }

  static toCollectionResponse(users: UserEntity[]) {
    const formattedUsers = users.map((user) => {
      const { password, ...userWithoutPassword } = user;
      void password;
      return userWithoutPassword;
    });
    return HateoasUtil.formatCollection(formattedUsers, [
      { rel: 'self', href: '/users', method: 'GET' },
      { rel: 'create', href: '/users', method: 'POST' },
    ]);
  }
}
