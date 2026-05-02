import { useEffect, useState, useCallback } from 'react'
import { fetchNotifications } from '../services/api'

export default function useNotifications({ page = 1, limit = 10, notification_type = '', authHeader = '' } = {}) {
  const [data, setData] = useState({ items: [], meta: {} })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const load = useCallback(async (opts = {}) => {
    setLoading(true)
    setError(null)
    try {
      const payload = await fetchNotifications({
        page: opts.page ?? page,
        limit: opts.limit ?? limit,
        notification_type: opts.notification_type ?? notification_type,
        authHeader: opts.authHeader ?? authHeader,
      })
      // Handle different response formats
      if (payload && payload.items) {
        setData({ items: payload.items, meta: payload.meta || {} })
      } else if (Array.isArray(payload)) {
        setData({ items: payload, meta: { total: payload.length } })
      } else if (payload && payload.data) {
        setData({ items: payload.data, meta: payload.meta || {} })
      } else {
        setData({ items: [], meta: {} })
      }
    } catch (err) {
      setError(err.message || 'UNKNOWN')
    } finally {
      setLoading(false)
    }
  }, [page, limit, notification_type, authHeader])

  useEffect(() => {
    load()
  }, [load])

  return { data, loading, error, reload: load }
}
