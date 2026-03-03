import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { FastifyReply } from 'fastify';
import { CustomException } from '../exceptions/custom.exception';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<FastifyReply>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Erro interno no servidor';
    let data: unknown = {};

    if (exception instanceof CustomException) {
      status = exception.statusCode;
      message = exception.message;
      data = exception.data;
    } else if (
      exception instanceof Prisma.PrismaClientValidationError ||
      exception instanceof Prisma.PrismaClientKnownRequestError
    ) {
      // Captura erros do Prisma Client (validação e erros conhecidos)
      status = HttpStatus.BAD_REQUEST;
      message = 'Atenção!';
      data =
        'Ocorreu uma inconsistência no sistema, se persistir contate o suporte.';
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const responseBody = exception.getResponse() as any;

      if (typeof responseBody === 'object' && responseBody !== null) {
        // Handle ValidationPipe errors from exceptionFactory
        if (
          status === HttpStatus.BAD_REQUEST &&
          Array.isArray(responseBody.message)
        ) {
          const errors = responseBody.message as {
            property: string;
            message?: string;
          }[];

          const errorMap: Record<string, string> = {};
          let hasMissingField = false;

          errors.forEach((err) => {
            const errorMessage =
              typeof err.message === 'string' ? err.message : '';

            errorMap[err.property] = errorMessage;

            if (!errorMessage) {
              return;
            }

            const normalizedMessage = errorMessage.toLowerCase();

            if (
              normalizedMessage.includes('obrigatório') ||
              normalizedMessage.includes('should not be empty')
            ) {
              hasMissingField = true;
            }
          });

          if (hasMissingField) {
            status = HttpStatus.UNPROCESSABLE_ENTITY;
            message = 'Atenção!';
          } else {
            message = 'Erro de validação';
          }
          data = errorMap;
        } else if (
          status === HttpStatus.UNAUTHORIZED &&
          (responseBody.message === 'Unauthorized' || !responseBody.message)
        ) {
          message = 'Atenção!';
          data = 'Informe o token de autenticação';
        } else if (
          status === HttpStatus.FORBIDDEN &&
          (responseBody.message === 'Forbidden resource' ||
            !responseBody.message)
        ) {
          message = 'Atenção!';
          data = 'Você não tem permissão para acessar este recurso';
        } else {
          message = responseBody.message || exception.message;
          data =
            typeof responseBody.error === 'string'
              ? responseBody.error
              : responseBody.message || {};
        }
      } else {
        message = 'Atenção!';
        data = exception.message;
      }
    } else if (exception instanceof Error) {
      message = 'Atenção!';
      data = exception.message;
    }

    void response.status(status).send({
      statusCode: status,
      message,
      data,
    });
  }
}
