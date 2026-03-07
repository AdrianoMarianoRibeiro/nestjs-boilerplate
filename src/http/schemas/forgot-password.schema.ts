import z from "zod";
import { ZodValidationPipe } from "../pipes/zod-validation.pipe";

const forgotPasswordBodySchema = z.object({
  email: z.email(),
});

export type ForgotPasswordBodySchema = z.infer<typeof forgotPasswordBodySchema>;

export const forgotPasswordValidationPipe = new ZodValidationPipe(
  forgotPasswordBodySchema,
);
