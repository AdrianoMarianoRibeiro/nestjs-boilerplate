export abstract class BaseEntity {
  id: bigint;
  uuid: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date | null;

  constructor(partial: Partial<BaseEntity>) {
    Object.assign(this, partial);
  }
}
