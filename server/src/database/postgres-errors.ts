import { QueryFailedError } from 'typeorm'

const UNIQUE_VIOLATION = '23505'
const INVALID_CHARACTER = '22021'

const hasCode = (error: unknown, code: string) =>
  error instanceof QueryFailedError && error.driverError.code === code

export const isUniqueViolation = (error: unknown) => hasCode(error, UNIQUE_VIOLATION)
export const isInvalidCharacter = (error: unknown) => hasCode(error, INVALID_CHARACTER)
