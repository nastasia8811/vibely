import { Catch, HttpException, HttpStatus, Logger } from '@nestjs/common'
import type { ArgumentsHost, ExceptionFilter } from '@nestjs/common'
import type { Request, Response } from 'express'
import { isInvalidCharacter } from '../database/postgres-errors.js'
import { AppError, ERROR_STATUS } from './app-error.js'

interface ErrorBody {
  statusCode: number
  code: string
  message: string
  details?: string[]
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter<unknown> {
  private readonly logger = new Logger('Errors')

  catch(exception: unknown, host: ArgumentsHost) {
    const http = host.switchToHttp()
    const { requestId } = http.getRequest<Request>()
    const body = this.toBody(exception)

    if (body.statusCode >= 500) {
      const reason = exception instanceof Error ? exception.stack : 'Unknown error'
      this.logger.error(`${requestId} ${reason}`)
    }

    const response = http.getResponse<Response>()
    response.status(body.statusCode).json({ ...body, requestId })
  }

  private toBody(exception: unknown): ErrorBody {
    if (exception instanceof AppError) {
      const { code, message } = exception
      return { statusCode: ERROR_STATUS[code], code, message }
    }

    if (exception instanceof HttpException) {
      return this.fromHttpException(exception)
    }

    if (isInvalidCharacter(exception)) {
      return { statusCode: 400, code: 'BAD_REQUEST', message: 'Text has an invalid character' }
    }

    return { statusCode: 500, code: 'INTERNAL_ERROR', message: 'Something went wrong' }
  }

  private fromHttpException(exception: HttpException): ErrorBody {
    const statusCode = exception.getStatus()
    const code = HttpStatus[statusCode] ?? 'HTTP_ERROR'
    const response = exception.getResponse()

    if (exception.cause instanceof SyntaxError) {
      return { statusCode, code, message: 'Invalid JSON' }
    }

    if (typeof response === 'object' && 'message' in response && Array.isArray(response.message)) {
      return { statusCode, code, message: 'Validation failed', details: response.message }
    }

    return { statusCode, code, message: exception.message }
  }
}
