import type { DataSourceOptions } from 'typeorm'
import { User } from './entities/user.entity.js'

export const buildDataSourceOptions = (url: string): DataSourceOptions => ({
  type: 'postgres',
  url,
  entities: [User],
  migrations: ['dist/database/migrations/*.js'],
  synchronize: false,
  logging: false,
})
