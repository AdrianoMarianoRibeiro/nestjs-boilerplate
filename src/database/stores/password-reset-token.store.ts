export abstract class PasswordResetTokenStore {
  abstract set(
    token: string,
    userId: string,
    ttlSeconds: number,
  ): Promise<void>;

  abstract getUserId(token: string): Promise<string | null>;

  abstract delete(token: string): Promise<void>;
}
