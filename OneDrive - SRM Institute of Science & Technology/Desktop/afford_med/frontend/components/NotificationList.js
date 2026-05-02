import React from 'react'
import NotificationItem from './NotificationItem'

export default function NotificationList({ items = [], isRead, onOpen }) {
  if (!items.length) return <div style={{ padding: 12 }}>No notifications found.</div>
  return (
    <div>
      {items.map((it) => (
        <NotificationItem key={it.id} item={it} isRead={isRead?.(it)} onOpen={onOpen} />
      ))}
    </div>
  )
}
