import { BaseEntity } from '../../../common/entities/base.entity';
import { RoleEntity } from './role.entity';
export declare class UserEntity extends BaseEntity {
    name: string;
    login: string;
    password?: string;
    roles?: RoleEntity[];
    constructor(partial: Partial<UserEntity>);
}
