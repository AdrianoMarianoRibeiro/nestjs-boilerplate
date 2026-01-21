import { BaseEntity } from '../../../common/entities/base.entity';

export class CustomerLicenseEntity extends BaseEntity {
  name: string;
  document: string;

  // Relacionamentos - Lazy loading (não carregados por padrão para evitar referências circulares)
  users?: any[]; // UserEntity[]
  licenses?: any[]; // LicenseEntity[]
  customers?: any[]; // CustomerEntity[]
  categories?: any[]; // CategoryEntity[]
  products?: any[]; // ProductEntity[]
  stockMovements?: any[]; // StockMovementEntity[]
  cashierSessions?: any[]; // CashierSessionEntity[]
  sales?: any[]; // SaleEntity[]

  constructor(partial: Partial<CustomerLicenseEntity>) {
    super(partial);
    Object.assign(this, partial);
  }

  /**
   * Verifica se o CustomerLicense possui uma licença válida (não expirada e não deletada)
   *
   * @returns {boolean} true se houver pelo menos uma licença válida
   */
  get hasValidLicense(): boolean {
    const hasLicenses = this.licenses && this.licenses.length > 0;
    if (!hasLicenses) return false;

    const validLicense = this.licenses!.find((license: any) => {
      const isNotDeleted = !license.deletedAt;
      const isNotExpired = new Date() <= new Date(license.expiresAt);
      return isNotDeleted && isNotExpired;
    });

    return !!validLicense;
  }
}
