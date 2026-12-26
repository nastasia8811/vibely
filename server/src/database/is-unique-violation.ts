import { QueryFailedError } from 'typeorm'

const UNIQUE_VIOLATION = '23505'

export const isUniqueViolation = (error: unknown) =>
  error instanceof QueryFailedError && error.driverError.code === UNIQUE_VIOLATION
