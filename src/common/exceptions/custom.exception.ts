import { HttpStatus } from '@nestjs/common';

export class CustomException extends Error {
  public readonly statusCode: HttpStatus;
  public readonly data: unknown;

  constructor(config: {
    statusCode: HttpStatus;
    message: string;
    data: unknown;
  }) {
    super(config.message);

    this.statusCode = config.statusCode;
    this.message = config.message;
    this.data = config.data;

    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}
