import axios from 'axios'

const API_BASE = process.env.NEXT_PUBLIC_NOTIFICATIONS_API || 'http://20.207.122.201/evaluation-service'
const AUTH_FROM_ENV = process.env.NEXT_PUBLIC_NOTIFICATIONS_AUTH_HEADER || ''

function buildClient(authHeader) {
  const headers = {}

  if (authHeader || AUTH_FROM_ENV) {
    headers.Authorization = authHeader || AUTH_FROM_ENV
  }

  return axios.create({
    baseURL: API_BASE,
    timeout: 10_000,
    headers,
  })
}

function normalizeResponse(payload) {
  if (Array.isArray(payload)) {
    return { items: payload, meta: { total: payload.length } }
  }

  if (payload && Array.isArray(payload.data)) {
    return { items: payload.data, meta: payload.meta || {} }
  }

  return { items: [], meta: {} }
}

export function resolveAuthHeader(value) {
  const trimmed = (value || '').trim()

  if (!trimmed) return ''
  if (trimmed.toLowerCase().startsWith('bearer ')) return trimmed
  return `Bearer ${trimmed}`
}

export function getDemoNotifications() {
  return {
    items: [
      {
        id: 1,
        type: 'Placement',
        message: 'Placement drive shortlist released',
        timestamp: '2026-05-02T09:00:00Z',
        createdAt: '2026-05-02T09:00:00Z',
        read: false,
      },
      {
        id: 2,
        type: 'Result',
        message: 'Result for Algorithms published',
        timestamp: '2026-05-02T08:30:00Z',
        createdAt: '2026-05-02T08:30:00Z',
        read: false,
      },
      {
        id: 3,
        type: 'Event',
        message: 'Campus talk at 5 PM',
        timestamp: '2026-05-01T17:00:00Z',
        createdAt: '2026-05-01T17:00:00Z',
        read: false,
      },
      {
        id: 4,
        type: 'Placement',
        message: 'Interview round 2 shortlist',
        timestamp: '2026-05-01T14:22:00Z',
        createdAt: '2026-05-01T14:22:00Z',
        read: true,
      },
      {
        id: 5,
        type: 'Result',
        message: 'Data Structures grades are out',
        timestamp: '2026-05-01T10:15:00Z',
        createdAt: '2026-05-01T10:15:00Z',
        read: false,
      },
    ],
    meta: { total: 5 },
  }
}

export async function fetchNotifications({ limit = 10, page = 1, notification_type, authHeader } = {}) {
  // Use demo data if no auth header is provided
  if (!authHeader) {
    const demo = getDemoNotifications()
    let items = demo.items

    // Filter by type if specified
    if (notification_type && notification_type !== 'All') {
      items = items.filter((item) => item.type === notification_type)
    }

    // Apply limit
    items = items.slice(0, limit)

    return {
      items,
      meta: { total: items.length },
    }
  }

  const client = buildClient(authHeader)

  try {
    const params = { limit, page }
    if (notification_type) params.notification_type = notification_type

    const response = await client.get('/notifications', { params })
    return normalizeResponse(response.data)
  } catch (err) {
    const status = err?.response?.status
    if (status === 401) throw new Error('UNAUTHORIZED')
    throw new Error('NETWORK_ERROR')
  }
}

export async function fetchNotificationById(id, { authHeader } = {}) {
  const client = buildClient(authHeader)

  try {
    const response = await client.get(`/notifications/${id}`)
    return response.data
  } catch (err) {
    const status = err?.response?.status

    if (status === 401) throw new Error('UNAUTHORIZED')

    if (status === 404 || status === 405) {
      // Some evaluation backends only expose the collection route, so we fall back to a wider fetch.
      const listResponse = await client.get('/notifications', { params: { limit: 1000, page: 1 } })
      const normalized = normalizeResponse(listResponse.data)
      const match = normalized.items.find((item) => String(item.id) === String(id))

      if (match) return match
      throw new Error('NOT_FOUND')
    }

    throw new Error('NETWORK_ERROR')
  }
}
