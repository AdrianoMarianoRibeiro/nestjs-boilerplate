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
    cashier: boolean;
    administrativeArea: boolean;
  };
  cashier: ILoginCashierResult | null;
  accessToken: string;
  refreshToken: string;
}
