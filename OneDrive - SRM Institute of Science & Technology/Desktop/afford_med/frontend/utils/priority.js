// Small helper that turns notification type + timestamp into a comparable score
export const TYPE_WEIGHTS = {
  Placement: 3,
  Result: 2,
  Event: 1,
}

export function computePriority(notification) {
  const type = (notification.type || '').toString()
  const weight = TYPE_WEIGHTS[type] || 0
  const ts = Date.parse(notification.timestamp || notification.createdAt || 0) || 0
  // Weight dominates; timestamp gives recency ordering as tie-breaker
  return weight * 1e12 + Math.floor(ts / 1000)
}
