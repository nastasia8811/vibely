import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export function useRedirect(path: '/' | '/login', when: boolean) {
  const router = useRouter()
  useEffect(() => {
    if (when) router.replace(path)
  }, [router, path, when])
}
