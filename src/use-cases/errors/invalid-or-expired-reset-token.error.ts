import { BadRequestException } from "@nestjs/common";

export class InvalidOrExpiredResetTokenError extends BadRequestException {
  constructor() {
    super("Invalid or expired reset token.");
  }
}
