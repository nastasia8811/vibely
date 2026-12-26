import { FormError } from './auth-page'
import { Button } from './button'

export function LoadError({ error, retry }: { error: Error; retry: () => void }) {
  return (
    <div className='flex flex-col items-start gap-4'>
      <FormError error={error} />
      <Button onClick={retry}>Try again</Button>
    </div>
  )
}
