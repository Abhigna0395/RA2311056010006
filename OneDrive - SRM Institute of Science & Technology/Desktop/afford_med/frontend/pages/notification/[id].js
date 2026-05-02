import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Layout from '../../components/Layout'
import { fetchNotificationById } from '../../services/api'
import useAuthToken from '../../hooks/useAuthToken'
import useReadNotifications from '../../hooks/useReadNotifications'
import Typography from '@mui/material/Typography'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Link from 'next/link'

export default function NotificationDetail() {
  const router = useRouter()
  const { id } = router.query
  const { authToken, hydrated } = useAuthToken()
  const { markAsRead } = useReadNotifications()
  const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const authHeader = authToken
    ? authToken.toLowerCase().startsWith('bearer ')
      ? authToken
      : `Bearer ${authToken}`
    : ''

  useEffect(() => {
    if (!id || !hydrated) return
    let active = true
    setLoading(true)
    fetchNotificationById(id, { authHeader })
      .then((d) => {
        if (active) {
          setItem(d)
          markAsRead(id)
        }
      })
      .catch((e) => { if (active) setError(e.message || 'ERROR') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [id, hydrated, authHeader, markAsRead])

  // Marking read would normally be a server call. Here we assume navigation means read.

  return (
    <Layout>
      <div style={{ marginBottom: 12 }}>
        <Link href="/">
          <Button variant="outlined">Back</Button>
        </Link>
      </div>

      <Card className="card">
        <CardContent>
          {!authToken && (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              You can still browse the detail page, but the API works best once a token is saved on the home page.
            </Typography>
          )}
          {loading && <Typography>Loading…</Typography>}
          {error && <Typography color="error">{error}</Typography>}
          {item && (
            <>
              <Typography variant="h6">{item.type} — {item.message}</Typography>
              <Typography variant="caption" color="text.secondary">{item.timestamp}</Typography>
              <div style={{ marginTop: 12 }}>
                <Typography variant="body1">{item.details || item.message}</Typography>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </Layout>
  )
}
