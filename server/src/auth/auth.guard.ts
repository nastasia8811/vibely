import { Injectable } from '@nestjs/common'
import type { CanActivate, ExecutionContext } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import type { Request } from 'express'
import { AppError } from '../common/app-error.js'
import { IS_PUBLIC } from './decorators.js'
import { SessionsService } from './sessions.service.js'

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly sessions: SessionsService
  ) {}

  async canActivate(context: ExecutionContext) {
    const targets = [context.getHandler(), context.getClass()]
    if (this.reflector.getAllAndOverride<boolean | undefined>(IS_PUBLIC, targets)) return true

    const request = context.switchToHttp().getRequest<Request>()
    const [type, token] = request.headers.authorization?.split(' ') ?? []
    if (type !== 'Bearer' || !token) throw new AppError('UNAUTHORIZED', 'Log in first')

    const session = await this.sessions.findByToken(token)
    if (!session) throw new AppError('UNAUTHORIZED', 'Session expired, log in again')

    Object.assign(request, session)
    return true
  }
}
