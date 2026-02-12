import { createHash } from 'crypto';

export abstract class HashUtil {
  static secret = process.env.SIGNED_SECRET;
  private static readonly hashes = new Map<string, number>();

  static async make(value: any, hashType: string = 'sha256'): Promise<string> {
    try {
      return createHash(hashType).update(value).digest('hex');
    } catch (error) {
      throw error;
    }
  }
}
