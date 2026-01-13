import { BaseEntity } from '../../../common/entities/base.entity';
export declare class UserEntity extends BaseEntity {
    name: string;
    login: string;
    password?: string;
    role: 'ADMIN' | 'OPERATOR';
    constructor(partial: Partial<UserEntity>);
}
