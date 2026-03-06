export interface ILoginCashierResult {
  uuid: string;
  status: 'OPEN' | 'CLOSED';
  openedAt: Date;
  openingBalance: number;
}

export interface ILoginResult {
  user: {
    id: string;
    name: string;
  };
  menu: {
    dashboard: boolean;
    sales: boolean;
    products: boolean;
    categories: boolean;
    stock: boolean;
    clients: boolean;
    users: boolean;
    reports: boolean;
    box: boolean;
    accountsReceivable: boolean;
    license: boolean;
    settings: boolean;
  };
  licenses: {
    id: string;
    name: string;
    expiresAt: Date | null;
  }[];
  cashier: ILoginCashierResult | null;
  accessToken: string;
  refreshToken: string;
}
