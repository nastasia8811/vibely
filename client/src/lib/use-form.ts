import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import type { SubmitEvent } from 'react'
import type { ZodType } from 'zod'

type Values = Record<string, unknown>

interface Options<Input, Result> {
  schema: ZodType<Input>
  submit: (input: Input) => Promise<Result>
  prepare?: (values: Values) => Values
  onSuccess?: (result: Result, input: Input) => void
}

export function useForm<Input, Result>(options: Options<Input, Result>) {
  const { schema, submit, prepare = values => values, onSuccess } = options
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const mutation = useMutation({ mutationFn: submit, onSuccess })

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const values = prepare(Object.fromEntries(new FormData(event.currentTarget)))
    const result = schema.safeParse(values)

    if (result.success) {
      setFieldErrors({})
      mutation.mutate(result.data)
      return
    }

    const issues = result.error.issues.toReversed()
    setFieldErrors(Object.fromEntries(issues.map(issue => [issue.path[0], issue.message])))
  }

  return { ...mutation, fieldErrors, onSubmit }
}
