import { Logger } from "@nestjs/common";
import { Prisma, PrismaClient } from "../generated/prisma/client";
import { getAuditContext } from "./audit.context";

const WRITE_OPERATIONS = new Set([
  "create",
  "update",
  "delete",
  "upsert",
  "createMany",
  "updateMany",
  "deleteMany",
]);

const SINGLE_RECORD_OPS = new Set(["create", "update", "delete", "upsert"]);

const SENSITIVE_FIELDS = new Set(["password"]);

function sanitize(obj: unknown): Record<string, unknown> | null {
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) return null;

  const result = { ...(obj as Record<string, unknown>) };

  for (const field of SENSITIVE_FIELDS) {
    if (field in result) result[field] = "[REDACTED]";
  }

  return result;
}

function toClientKey(model: string): string {
  return model.charAt(0).toLowerCase() + model.slice(1);
}

const logger = new Logger("AuditLog");

export function createAuditExtension(baseClient: PrismaClient) {
  return Prisma.defineExtension({
    name: "audit-log",
    query: {
      $allModels: {
        async $allOperations({
          model,
          operation,
          args,
          query,
        }: {
          model: string;
          operation: string;
          args: Record<string, unknown>;
          query: (args: unknown) => Promise<unknown>;
        }) {
          if (model === "AuditLog" || !WRITE_OPERATIONS.has(operation)) {
            return query(args);
          }

          const ctx = getAuditContext();

          let before: Record<string, unknown> | null = null;
          let recordId: string | null =
            (args?.where as Record<string, unknown>)?.id != null
              ? String((args.where as Record<string, unknown>).id)
              : null;

          if (
            SINGLE_RECORD_OPS.has(operation) &&
            (operation === "update" ||
              operation === "delete" ||
              operation === "upsert") &&
            recordId
          ) {
            const modelKey = toClientKey(model);
            const modelClient = (baseClient as any)[modelKey] as
              | {
                  findUnique: (args: unknown) => Promise<unknown>;
                }
              | undefined;

            if (modelClient) {
              const oldRecord = await modelClient
                .findUnique({ where: { id: recordId } })
                .catch(() => null);
              before = sanitize(oldRecord);
            }
          }

          const result = await query(args);

          if (operation === "create" || operation === "upsert") {
            recordId =
              (result as Record<string, unknown> | null)?.id != null
                ? String((result as Record<string, unknown>).id)
                : null;
          }

          const after = operation !== "delete" ? sanitize(result) : null;

          const auditData = {
            model,
            action: operation.toUpperCase(),
            recordId: recordId ?? undefined,
            before: (before as Prisma.InputJsonValue) ?? undefined,
            after: (after as Prisma.InputJsonValue) ?? undefined,
            userId: ctx.userId,
            userIp: ctx.userIp,
            userAgent: ctx.userAgent,
          };

          baseClient.auditLog
            .create({
              data: auditData as Prisma.AuditLogCreateInput,
            })
            .catch((err: unknown) => {
              logger.error(
                `[AuditLog] Failed to write audit entry: ${String(err)}`,
              );
            });

          return result;
        },
      },
    },
  });
}
