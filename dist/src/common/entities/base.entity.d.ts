export declare abstract class BaseEntity {
    id: bigint;
    uuid: string;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date | null;
    constructor(partial: Partial<BaseEntity>);
}
