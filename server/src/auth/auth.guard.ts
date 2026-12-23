import { Injectable } from '@nestjs/common'
import type { CanActivate, ExecutionContext } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { JwtService } from '@nestjs/jwt'
import { InjectRepository } from '@nestjs/typeorm'
import type { Request } from 'express'
import { Repository } from 'typeorm'
import { AppError } from '../common/app-error.js'
import { User } from '../database/entities/index.js'
import { IS_PUBLIC } from './decorators.js'

export interface TokenPayload {
  sub: string
  version: number
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwt: JwtService,
    @InjectRepository(User) private readonly users: Repository<User>
  ) {}

  async canActivate(context: ExecutionContext) {
    const targets = [context.getHandler(), context.getClass()]
    if (this.reflector.getAllAndOverride<boolean | undefined>(IS_PUBLIC, targets)) return true

    const request = context.switchToHttp().getRequest<Request>()
    request.user = await this.authenticate(request.headers.authorization)
    return true
  }

  private async authenticate(header = '') {
    const [type, token] = header.split(' ')
    if (type !== 'Bearer' || !token) throw new AppError('UNAUTHORIZED', 'Log in first')

    const payload = await this.jwt.verifyAsync<TokenPayload>(token).catch(() => null)
    const user = payload && (await this.users.findOneBy({ id: payload.sub }))
    if (!user || user.tokenVersion !== payload.version) {
      throw new AppError('UNAUTHORIZED', 'Session expired, log in again')
    }
    return user
  }
}
