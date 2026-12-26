import { randomUUID } from 'node:crypto'
import { Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { del, put } from '@vercel/blob'
import type { Env } from '../config/env.js'

@Injectable()
export class StorageService {
  private readonly logger = new Logger('Storage')
  private readonly token: string

  constructor(config: ConfigService<Env, true>) {
    this.token = config.get('BLOB_READ_WRITE_TOKEN', { infer: true })
  }

  async upload(folder: string, { buffer, mimetype }: Express.Multer.File) {
    const { url } = await put(`${folder}/${randomUUID()}`, buffer, {
      access: 'public',
      contentType: mimetype,
      token: this.token,
    })
    return url
  }

  async remove(url: string) {
    try {
      await del(url, { token: this.token })
    } catch {
      this.logger.error('File was not deleted')
    }
  }
}
