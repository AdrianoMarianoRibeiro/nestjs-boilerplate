export class CashierMovementEntity {
  id?: bigint;
  uuid?: string;
  cashierSessionId: bigint;
  customerLicenseId: bigint;
  type: 'BLEED' | 'SUPPLY';
  amount: number;
  description?: string;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;

  constructor(partial: Partial<CashierMovementEntity>) {
    Object.assign(this, partial);
  }
}
