export declare enum StockMovementType {
    IN = "IN",
    OUT = "OUT"
}
export declare class CreateStockMovementDto {
    productId: string;
    type: StockMovementType;
    quantity: number;
    reason?: string;
}
