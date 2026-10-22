import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { FastifyReply, FastifyRequest } from 'fastify';
import { BaseResponse } from '../../_base/response/base.response';
import { ResponseMessages } from '../enums/ResponseMessages.enum';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const reply = ctx.getResponse<FastifyReply>();
    const request = ctx.getRequest<FastifyRequest>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse =
      exception instanceof HttpException ? exception.getResponse() : null;

    let message: string = ResponseMessages.INTERNAL_SERVER_ERROR;
    let details: any = null;

    if (typeof exceptionResponse === 'string') {
      message = exceptionResponse;
    } else if (exceptionResponse && typeof exceptionResponse === 'object') {
      const respObj = exceptionResponse as Record<string, any>;
      if (Array.isArray(respObj.message)) {
        message = respObj.message[0];
        details = respObj.message;
      } else if (respObj.message) {
        message = respObj.message;
      }
    } else if (exception instanceof Error) {
      this.logger.error(`[${request.method} ${request.url}] ${exception.message}`, exception.stack);
    }

    const payload = BaseResponse.fail(message, details);
    reply.status(status).send(payload);
  }
}
