export declare enum PaymentMethod {
    CASH = "CASH",
    CREDIT_CARD = "CREDIT_CARD",
    DEBIT_CARD = "DEBIT_CARD",
    PIX = "PIX",
    TERM = "TERM"
}
export declare class CreateSaleItemDto {
    productId: string;
    quantity: number;
}
export declare class CreateSalePaymentDto {
    method: PaymentMethod;
    amount: number;
    installments?: number;
}
export declare class CreateSaleDto {
    customerId?: string;
    userId: string;
    items: CreateSaleItemDto[];
    payments: CreateSalePaymentDto[];
}
