import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'priority-inbox.auth-token'

export default function useAuthToken() {
  const [authToken, setAuthToken] = useState('')
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    const savedToken = window.localStorage.getItem(STORAGE_KEY) || ''
    setAuthToken(savedToken)
    setHydrated(true)
  }, [])

  const saveToken = useCallback((nextToken) => {
    const cleaned = (nextToken || '').trim()
    setAuthToken(cleaned)
    window.localStorage.setItem(STORAGE_KEY, cleaned)
  }, [])

  const clearToken = useCallback(() => {
    setAuthToken('')
    window.localStorage.removeItem(STORAGE_KEY)
  }, [])

  return { authToken, hydrated, saveToken, clearToken }
}
