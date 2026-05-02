import React from 'react'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

export default function Layout({ children }) {
  return (
    <Container className="container">
      <header className="header">
        <Typography variant="h6">Priority Inbox</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Typography variant="body2" color="text.secondary">Notifications</Typography>
        </Box>
      </header>

      <main>{children}</main>

      <footer style={{ marginTop: 32, textAlign: 'center' }}>
        <small style={{ color: '#616161' }}>Built for evaluation — demo fallback active</small>
      </footer>
    </Container>
  )
}
