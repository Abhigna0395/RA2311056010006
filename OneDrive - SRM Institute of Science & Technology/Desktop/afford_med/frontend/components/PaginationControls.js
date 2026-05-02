import React from 'react'
import Stack from '@mui/material/Stack'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

export default function PaginationControls({ page, onChange, hasMore }) {
  return (
    <Stack direction="row" spacing={2} alignItems="center" justifyContent="center" sx={{ mt: 2 }}>
      <Button disabled={page <= 1} onClick={() => onChange(page - 1)} size="small">Previous</Button>
      <Typography variant="body2">Page {page}</Typography>
      <Button disabled={!hasMore} onClick={() => onChange(page + 1)} size="small">Next</Button>
    </Stack>
  )
}
