// Service Alerts tab: a search box and a list of active alerts.
import { useState } from 'react'
import { Typography, TextField, Chip } from '@mui/material'

function AlertsView({ alerts }) {
  const [search, setSearch] = useState('')

  // Keep alerts whose lines or message contain the search text.
  // toLowerCase() on both sides makes the search ignore capital letters.
  const query = search.toLowerCase()
  const shownAlerts = alerts.filter(
    (a) => a.lines.toLowerCase().includes(query) || a.header.toLowerCase().includes(query)
  )

  return (
    <div>
      <Typography variant="h6">Service Alerts</Typography>
      <TextField
        label="Search by line or stop"
        size="small"
        fullWidth
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <p>{shownAlerts.length} alerts</p>

      {shownAlerts.map((a) => (
        <div key={a.id} className="alert-item">
          {/* Severity is out of 10. Severe alerts (7 or more) are red. {' '} adds a space. */}
          <Chip size="small" label={a.severity + '/10'} color={a.severity >= 7 ? 'error' : 'default'} />{' '}
          <strong className="capitalize">{a.effect}</strong> ({a.lines})
          <p>{a.header}</p>
        </div>
      ))}
    </div>
  )
}

export default AlertsView
