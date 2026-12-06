import { useEffect, useState } from 'react'
import { getUserProfileAPI } from '../features/profile/api.ts'
import { useAuthStore } from '../features/auth/useAuthStore.ts'

export interface MySummary {
  userName: string
  name: string
  image: string
}

let cache: MySummary | null = null
let inflight: Promise<MySummary | null> | null = null

/** Lightweight "who am I" for shell chrome (sidebar card, composer avatar). */
export function useMySummary(): MySummary {
  const authUserName = useAuthStore((s) => s.authUserName)
  const [me, setMe] = useState<MySummary>(
    cache ?? { userName: authUserName, name: authUserName, image: '' },
  )

  useEffect(() => {
    if (cache) {
      setMe(cache)
      return
    }
    if (!inflight) {
      inflight = getUserProfileAPI()
        .then((r) => {
          const p = r.data?.profile
          cache = p
            ? { userName: p.user_name, name: p.name || p.user_name, image: p.image || '' }
            : null
          return cache
        })
        .catch(() => null)
    }
    let alive = true
    inflight.then((v) => {
      if (alive && v) setMe(v)
    })
    return () => {
      alive = false
    }
  }, [])

  return me
}
