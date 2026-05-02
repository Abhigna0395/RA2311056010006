import React, { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/router'
import Layout from '../components/Layout'
import useNotifications from '../hooks/useNotifications'
import useAuthToken from '../hooks/useAuthToken'
import useReadNotifications from '../hooks/useReadNotifications'
import ImportantNotifications from '../components/ImportantNotifications'
import NotificationList from '../components/NotificationList'
import PaginationControls from '../components/PaginationControls'
import LoadingSkeleton from '../components/LoadingSkeleton'
import ErrorBanner from '../components/ErrorBanner'
import AuthPanel from '../components/AuthPanel'
import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

const TYPES = ['', 'Placement', 'Result', 'Event']
const DEFAULT_LIMIT = 10

function readNumberParam(value, fallback) {
  const parsed = Number.parseInt(Array.isArray(value) ? value[0] : value, 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}

function readStringParam(value, fallback = '') {
  const current = Array.isArray(value) ? value[0] : value
  return typeof current === 'string' ? current : fallback
}

export default function Home() {
  const router = useRouter()
  const { authToken, hydrated, saveToken, clearToken } = useAuthToken()
  const { markAsRead, isRead } = useReadNotifications()

  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(DEFAULT_LIMIT)
  const [type, setType] = useState('')

  useEffect(() => {
    if (!router.isReady) return

    setPage(readNumberParam(router.query.page, 1))
    setLimit(readNumberParam(router.query.limit, DEFAULT_LIMIT))
    setType(readStringParam(router.query.notification_type, ''))
  }, [router.isReady, router.query.page, router.query.limit, router.query.notification_type])

  const authHeader = useMemo(() => {
    if (!authToken) return ''
    return authToken.toLowerCase().startsWith('bearer ') ? authToken : `Bearer ${authToken}`
  }, [authToken])

  const { data, loading, error, reload } = useNotifications({
    page,
    limit,
    notification_type: type,
    authHeader,
    enabled: Boolean(authHeader),
  })

  const items = data.items || []
  const hasMore = (data.meta && data.meta.total && data.meta.total > page * limit) || items.length === limit

  const pushQuery = (nextPage, nextLimit, nextType) => {
    router.replace(
      {
        pathname: '/',
        query: {
          page: nextPage,
          limit: nextLimit,
          notification_type: nextType || undefined,
        },
      },
      undefined,
      { shallow: true }
    )
  }

  const handleTypeChange = (nextType) => {
    setType(nextType)
    setPage(1)
    pushQuery(1, limit, nextType)
    reload({ page: 1, limit, notification_type: nextType, authHeader })
  }

  const handleLimitChange = (nextLimit) => {
    const parsed = Number.parseInt(nextLimit, 10) || DEFAULT_LIMIT
    setLimit(parsed)
    setPage(1)
    pushQuery(1, parsed, type)
    reload({ page: 1, limit: parsed, notification_type: type, authHeader })
  }

  const handlePageChange = (nextPage) => {
    setPage(nextPage)
    pushQuery(nextPage, limit, type)
    reload({ page: nextPage, limit, notification_type: type, authHeader })
  }

  const handleRefresh = () => {
    reload({ page, limit, notification_type: type, authHeader })
  }

  const handleSaveToken = (nextToken) => {
    saveToken(nextToken)
    reload({ page, limit, notification_type: type, authHeader: nextToken })
  }

  const handleOpen = (notificationId) => {
    markAsRead(notificationId)
  }

  if (!hydrated) {
    return (
      <Layout>
        <Typography>Loading your inbox…</Typography>
      </Layout>
    )
  }

  return (
    <Layout>
      <AuthPanel value={authToken} onSave={handleSaveToken} onClear={clearToken} onRefresh={handleRefresh} />

      <Stack spacing={2} sx={{ mb: 2 }}>
        <Typography variant="h6">All Notifications</Typography>
        <Typography variant="body2" color="text.secondary">
          Filter by type, page through results, and open any notification to mark it as read locally.
        </Typography>
      </Stack>

      <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', md: 'row' } }}>
        <Box sx={{ flex: 1 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 1.5 }}>
            <TextField
              select
              size="small"
              label="Filter type"
              value={type}
              onChange={(e) => handleTypeChange(e.target.value)}
              sx={{ minWidth: 180 }}
            >
              {TYPES.map((option) => (
                <MenuItem key={option} value={option}>
                  {option || 'All types'}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              size="small"
              label="Limit"
              value={String(limit)}
              onChange={(e) => handleLimitChange(e.target.value)}
              sx={{ minWidth: 120 }}
            >
              {['5', '10', '20'].map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </TextField>
          </Stack>

          <div className="card">
            {loading ? (
              <LoadingSkeleton />
            ) : error ? (
              <ErrorBanner message={error} onRetry={handleRefresh} />
            ) : (
              <NotificationList items={items} isRead={isRead} onOpen={handleOpen} />
            )}
            <PaginationControls page={page} onChange={handlePageChange} hasMore={hasMore} />
          </div>
        </Box>

        <Box sx={{ width: { xs: '100%', md: 340 } }}>
          <div className="card">
            <ImportantNotifications items={items} limit={3} isRead={isRead} />
          </div>
        </Box>
      </Box>
    </Layout>
  )
}
