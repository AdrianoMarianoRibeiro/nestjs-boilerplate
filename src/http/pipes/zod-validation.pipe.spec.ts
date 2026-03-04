import { BadRequestException } from "@nestjs/common";
import { describe, it, expect } from "vitest";
import { z } from "zod";
import { ZodValidationPipe } from "./zod-validation.pipe";

const testSchema = z.object({
  email: z.email(),
  name: z.string().min(1),
});

describe("ZodValidationPipe", () => {
  const pipe = new ZodValidationPipe(testSchema);

  it("should be able to return parsed value when input is valid", () => {
    const value = { email: "a@b.com", name: "John" };
    expect(pipe.transform(value)).toEqual(value);
  });

  it("should be able to throw BadRequestException with errors when ZodError", () => {
    const value = { email: "invalid", name: "" };
    try {
      pipe.transform(value);
      expect.fail("should have thrown");
    } catch (error) {
      expect(error).toBeInstanceOf(BadRequestException);
      const response = (error as BadRequestException).getResponse();
      expect(response).toMatchObject({
        message: "Validation failed",
        statusCode: 400,
      });
      expect(response).toHaveProperty("errors");
    }
  });

  it("should be able to throw BadRequestException with generic message for non-Zod errors", () => {
    const pipeWithThrowingSchema = new ZodValidationPipe(
      z.object({
        x: z.number().refine(() => {
          throw new Error("custom");
        }),
      }),
    );
    try {
      pipeWithThrowingSchema.transform({ x: 1 });
      expect.fail("should have thrown");
    } catch (error) {
      expect(error).toBeInstanceOf(BadRequestException);
      const response = (error as BadRequestException).getResponse();
      expect(response).toMatchObject({
        message: "Validation failed",
        statusCode: 400,
      });
    }
  });
});
