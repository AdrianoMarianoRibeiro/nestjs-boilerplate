export class CashierMovementEntity {
  id?: bigint;
  uuid?: string;
  cashierSessionId: bigint;
  customerLicenseId: bigint;
  type: 'BLEED' | 'SUPPLY';
  amount: number;
  description?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;

  constructor(partial: Partial<CashierMovementEntity>) {
    Object.assign(this, partial);
  }
}
