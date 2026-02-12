export abstract class DecimalUtil {
  static convertAmountToCents(amount: number): number {
    return Math.round(amount * 100);
  }

  static toPtBR(value: number): string {
    return value.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  }

  static toFixed(value: number, fixed: number = 2): number {
    return Number(value.toFixed(fixed));
  }
}
