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
    expiresAt: Date | null;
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
    license: boolean;
    settings: boolean;
  };
  cashier: ILoginCashierResult | null;
  accessToken: string;
  refreshToken: string;
}
