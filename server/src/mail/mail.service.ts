import { Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { createTransport } from 'nodemailer'
import type { Env } from '../config/env.js'

@Injectable()
export class MailService {
  private readonly logger = new Logger('Mail')
  private readonly clientUrl: string
  private readonly from: string
  private readonly transport

  constructor(config: ConfigService<Env, true>) {
    const port = config.get('SMTP_PORT', { infer: true })
    const user = config.get('SMTP_USER', { infer: true })
    const pass = config.get('SMTP_PASS', { infer: true })

    this.clientUrl = config.get('CLIENT_URL', { infer: true })
    this.from = `Vibely <${user ?? 'no-reply@vibely.local'}>`
    this.transport = createTransport({
      host: config.get('SMTP_HOST', { infer: true }),
      port,
      secure: port === 465,
      auth: user ? { user, pass } : undefined,
      connectionTimeout: 10_000,
    })
  }

  sendVerification(to: string, token: string) {
    const link = `${this.clientUrl}/verify-email#token=${token}`
    return this.send(
      to,
      'Confirm your email',
      `Welcome to Vibely!\n\nConfirm your email: ${link}\n\nThe link works for 24 hours.`
    )
  }

  sendPasswordReset(to: string, token: string) {
    const link = `${this.clientUrl}/reset-password#token=${token}`
    return this.send(
      to,
      'Reset your password',
      `Set a new password: ${link}\n\nThe link works for 1 hour. If it wasn't you, ignore this email.`
    )
  }

  private async send(to: string, subject: string, text: string) {
    try {
      await this.transport.sendMail({ from: this.from, to, subject, text })
    } catch (error) {
      const code = error instanceof Error && 'code' in error ? String(error.code) : 'UNKNOWN'
      this.logger.error(`"${subject}" was not sent: ${code}`)
    }
  }
}
