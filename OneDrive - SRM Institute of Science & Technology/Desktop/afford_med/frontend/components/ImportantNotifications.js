import React, { useMemo } from 'react'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import { computePriority } from '../utils/priority'

export default function ImportantNotifications({ items = [], limit = 3, isRead }) {
  const top = useMemo(() => {
    return [...items]
      .filter(Boolean)
      .filter((item) => !isRead?.(item))
      .sort((a, b) => computePriority(b) - computePriority(a))
      .slice(0, limit)
  }, [items, limit, isRead])

  if (!top.length) return null

  return (
    <Card sx={{ mb: 2 }}>
      <CardHeader title="Important Notifications" subheader="Top prioritized items" />
      <CardContent>
        {top.map((n) => (
          <div key={n.id} style={{ marginBottom: 8 }}>
            <Typography variant="body1" sx={{ fontWeight: 700 }}>{n.type}</Typography>
            <Typography variant="body2" color="text.secondary">{n.message}</Typography>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
