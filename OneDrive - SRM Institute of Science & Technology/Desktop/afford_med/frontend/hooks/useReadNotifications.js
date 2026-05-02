import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'priority-inbox.read-notifications'

export default function useReadNotifications() {
  const [readIds, setReadIds] = useState([])

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (!saved) return

    try {
      setReadIds(JSON.parse(saved))
    } catch {
      setReadIds([])
    }
  }, [])

  const persist = useCallback((nextIds) => {
    setReadIds(nextIds)
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextIds))
  }, [])

  const markAsRead = useCallback((notificationId) => {
    const id = String(notificationId)
    if (readIds.includes(id)) return
    persist([...readIds, id])
  }, [persist, readIds])

  const isRead = useCallback((notification) => {
    if (notification?.read || notification?.isRead) return true
    return readIds.includes(String(notification?.id))
  }, [readIds])

  return { readIds, markAsRead, isRead }
}
