import { PipeTransform, BadRequestException } from "@nestjs/common";
import { ZodError, ZodType } from "zod";
import { fromZodError } from "zod-validation-error";

export class ZodValidationPipe implements PipeTransform {
  constructor(private schema: ZodType) {}

  transform(value: unknown) {
    const schemaWithStrip = this.schema as unknown as { strip?: () => ZodType };
    const schemaToUse =
      typeof schemaWithStrip.strip === "function"
        ? schemaWithStrip.strip()
        : this.schema;

    try {
      return schemaToUse.parse(value);
    } catch (error) {
      if (error instanceof ZodError) {
        throw new BadRequestException({
          message: "Validation failed",
          statusCode: 400,
          errors: fromZodError(error),
        });
      }

      throw new BadRequestException("Validation failed");
    }
  }
}
