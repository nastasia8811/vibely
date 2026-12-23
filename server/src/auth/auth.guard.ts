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
import { RevokedTokensService } from './revoked-tokens.service.js'

export interface TokenPayload {
  sub: string
  version: number
  jti: string
  exp: number
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwt: JwtService,
    private readonly revokedTokens: RevokedTokensService,
    @InjectRepository(User) private readonly users: Repository<User>
  ) {}

  async canActivate(context: ExecutionContext) {
    const targets = [context.getHandler(), context.getClass()]
    if (this.reflector.getAllAndOverride<boolean | undefined>(IS_PUBLIC, targets)) return true

    const request = context.switchToHttp().getRequest<Request>()
    const [type, token] = request.headers.authorization?.split(' ') ?? []
    if (type !== 'Bearer' || !token) throw new AppError('UNAUTHORIZED', 'Log in first')

    const session = await this.authenticate(token)
    if (!session) throw new AppError('UNAUTHORIZED', 'Session expired, log in again')

    Object.assign(request, session)
    return true
  }

  private async authenticate(token: string) {
    const payload = await this.jwt.verifyAsync<TokenPayload>(token).catch(() => null)
    if (!payload) return null

    const [user, isRevoked] = await Promise.all([
      this.users.findOneBy({ id: payload.sub }),
      this.revokedTokens.isRevoked(payload),
    ])
    if (!user || isRevoked || user.tokenVersion !== payload.version) return null

    return { user, tokenPayload: payload }
  }
}
