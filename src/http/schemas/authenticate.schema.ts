import z from "zod";
import { ZodValidationPipe } from "../pipes/zod-validation.pipe";

const authenticateBodySchema = z.object({
  email: z.email(),
  password: z.string(),
});

export type AuthenticateBodySchema = z.infer<typeof authenticateBodySchema>;

export const authenticateValidationPipe = new ZodValidationPipe(
  authenticateBodySchema,
);
