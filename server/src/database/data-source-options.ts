import type { DataSourceOptions } from 'typeorm'
import { entities } from './entities/index.js'

export const buildDataSourceOptions = (url: string): DataSourceOptions => ({
  type: 'postgres',
  url,
  entities,
  migrations: ['dist/database/migrations/*.js'],
  synchronize: false,
  logging: false,
})
