import { AsyncLocalStorage } from "async_hooks";

export interface AuditContext {
  userId?: string;
  userIp?: string;
  userAgent?: string;
}

export const auditStorage = new AsyncLocalStorage<AuditContext>();

export function getAuditContext(): AuditContext {
  return auditStorage.getStore() ?? {};
}
