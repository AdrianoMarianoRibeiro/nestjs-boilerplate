import { PasswordResetTokenStore } from "@/database/stores/password-reset-token.store";

export class InMemoryPasswordResetTokenStore extends PasswordResetTokenStore {
  private store = new Map<string, string>();

  async set(token: string, userId: string, _ttlSeconds: number): Promise<void> {
    this.store.set(token, userId);
  }

  async getUserId(token: string): Promise<string | null> {
    return this.store.get(token) ?? null;
  }

  async delete(token: string): Promise<void> {
    this.store.delete(token);
  }
}
