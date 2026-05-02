import React from 'react'
import Link from 'next/link'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'

export default function NotificationItem({ item, isRead, onOpen }) {
  const unread = typeof isRead === 'boolean' ? !isRead : !item?.read && !item?.isRead

  return (
    <Card
      className={`card ${unread ? 'notification-unread' : 'notification-read'}`}
      sx={{ mb: 1, transition: 'transform 180ms ease, box-shadow 180ms ease', '&:hover': { transform: 'translateY(-1px)', boxShadow: 3 } }}
    >
      <CardContent>
        <Link href={`/notification/${encodeURIComponent(item.id)}`} passHref legacyBehavior>
          <a
            onClick={() => onOpen?.(item.id)}
            style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2 }}>
              <div>
                <Typography variant="subtitle1" sx={{ fontWeight: unread ? 700 : 500 }}>
                  {item.type || 'Unknown'}
                </Typography>
                <Typography variant="body2" sx={{ mt: 0.5, color: 'text.primary' }}>
                  {item.message || item.title}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {item.timestamp || item.createdAt}
                </Typography>
              </div>
              <Chip size="small" label={unread ? 'Unread' : 'Read'} color={unread ? 'primary' : 'default'} variant={unread ? 'filled' : 'outlined'} />
            </Box>
          </a>
        </Link>
      </CardContent>
    </Card>
  )
}
