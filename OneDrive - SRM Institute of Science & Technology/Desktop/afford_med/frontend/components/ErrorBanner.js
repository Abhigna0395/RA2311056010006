import React from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'

export default function ErrorBanner({ message, onRetry }) {
  if (!message) return null
  const text = message === 'PLEASE_ENTER_TOKEN'
    ? 'Please enter your token to load notifications.'
    : message === 'UNAUTHORIZED'
      ? 'The token was rejected by the API. Double-check it and try again.'
      : message === 'NOT_FOUND'
        ? 'That notification could not be found.'
        : message.startsWith('HTTP_')
          ? `Request failed (${message}).`
          : 'Unable to load notifications right now.'

  return (
    <Alert
      severity="error"
      action={onRetry ? <Button color="inherit" size="small" onClick={onRetry}>Retry</Button> : null}
    >
      <Stack spacing={0.5}>
        <span>{text}</span>
      </Stack>
    </Alert>
  )
}
