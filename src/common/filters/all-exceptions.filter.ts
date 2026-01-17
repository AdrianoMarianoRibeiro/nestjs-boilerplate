import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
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
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse() as any;

      if (typeof res === 'object' && res !== null) {
        // Handle ValidationPipe errors from exceptionFactory
        if (status === HttpStatus.BAD_REQUEST && Array.isArray(res.message)) {
          const errors = res.message as { property: string; message: string }[];

          const errorMap: Record<string, string> = {};
          let hasMissingField = false;

          errors.forEach((err) => {
            errorMap[err.property] = err.message;
            if (
              err.message.toLowerCase().includes('obrigatório') ||
              err.message.toLowerCase().includes('should not be empty')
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
          (res.message === 'Unauthorized' || !res.message)
        ) {
          message = 'Atenção!';
          data = 'Informe o token de autenticação';
        } else if (
          status === HttpStatus.FORBIDDEN &&
          (res.message === 'Forbidden resource' || !res.message)
        ) {
          message = 'Atenção!';
          data = 'Você não tem permissão para acessar este recurso';
        } else {
          message = res.message || exception.message;
          data = typeof res.error === 'string' ? res.error : res.message || {};
        }
      } else {
        message = exception.message;
      }
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    void response.status(status).send({
      statusCode: status,
      message,
      data,
    });
  }
}
