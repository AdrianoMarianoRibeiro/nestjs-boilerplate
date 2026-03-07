import z from "zod";
import { ZodValidationPipe } from "../pipes/zod-validation.pipe";

const resetPasswordBodySchema = z
  .object({
    token: z.string().min(1, "Token is required"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type ResetPasswordBodySchema = z.infer<typeof resetPasswordBodySchema>;

export const resetPasswordValidationPipe = new ZodValidationPipe(
  resetPasswordBodySchema,
);
