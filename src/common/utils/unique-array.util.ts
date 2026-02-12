export abstract class UniqueArrayUtil {
  static remove(array: any[] = []): any[] {
    return [...new Set(array)];
  }
}
