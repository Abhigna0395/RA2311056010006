import React, { useState } from 'react'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import TextField from '@mui/material/TextField'
import Stack from '@mui/material/Stack'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'

export default function AuthPanel({ value = '', onSave, onClear, onRefresh }) {
  const [draft, setDraft] = useState(value)

  React.useEffect(() => {
    setDraft(value)
  }, [value])

  return (
    <Card sx={{ mb: 2 }}>
      <CardHeader title="Authorization" subheader="Paste the token the evaluation gives you" />
      <CardContent>
        <Stack spacing={1.5}>
          <TextField
            label="Authorization token or Bearer header"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Bearer eyJhbGciOi..."
            fullWidth
            size="small"
            helperText="You can paste either the raw token or the full Bearer value."
          />
          <Stack direction="row" spacing={1}>
            <Button variant="contained" onClick={() => onSave(draft.trim())}>Save token</Button>
            <Button variant="outlined" onClick={onClear}>Clear</Button>
            <Button variant="text" onClick={onRefresh}>Refresh</Button>
          </Stack>
          <Typography variant="caption" color="text.secondary">
            Token is stored locally in your browser and sent only with notification requests.
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  )
}
