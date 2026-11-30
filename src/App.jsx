// The main component. It loads the MBTA data, and shows:
//   - a black bar at the top with the title and the tabs
//   - the map, filling the rest of the screen
//   - a panel floating over the map for the other tabs
//
// Switching tabs only changes the `view` state, so React re-draws part of the
// page without reloading the browser. That's what makes this a single page app.
import { useState, useEffect } from 'react'
import { AppBar, Toolbar, Typography, Button, Paper, Switch, FormControlLabel, Alert } from '@mui/material'
import { fetchVehicles, fetchAlerts, fetchRouteLines } from './api.js'
import MapView from './components/MapView.jsx'
import AlertsView from './components/AlertsView.jsx'
import ChartView from './components/ChartView.jsx'
import MyCommuteView from './components/MyCommuteView.jsx'
import charlieLogo from '../images/Charlie.png' // importing an image gives us its address to use in <img src>

// The tabs in the top bar. `value` is what gets saved in the `view` state.
const TABS = [
  { value: 'map', label: 'Live Map' },
  { value: 'alerts', label: 'Service Alerts' },
  { value: 'chart', label: 'Line Analytics' },
  { value: 'commute', label: 'My Commute' },
]

function App() {
  // useState gives us a value plus a function to change it.
  // Whenever a value changes, React re-draws the page.
  const [view, setView] = useState('map') // which tab is showing
  const [vehicles, setVehicles] = useState([])
  const [alerts, setAlerts] = useState([])
  const [routeLines, setRouteLines] = useState([]) // track shapes drawn on the map
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [lastUpdated, setLastUpdated] = useState('')
  const [autoRefresh, setAutoRefresh] = useState(false)

  // Gets the trains and alerts, then saves them.
  async function loadData() {
    setLoading(true)
    setError('')
    try {
      // `await` waits for each request to finish before moving on
      setVehicles(await fetchVehicles())
      setAlerts(await fetchAlerts())
      setLastUpdated(new Date().toLocaleTimeString())
    } catch (err) {
      setError(err.message)
    }
    setLoading(false)
  }

  // Gets the track shapes for the map. They never change, so this only runs once.
  async function loadRouteLines() {
    try {
      setRouteLines(await fetchRouteLines())
    } catch (err) {
      setError(err.message)
    }
  }

  // Runs once, when the page first opens. The [] at the end means "only once".
  useEffect(() => {
    loadData()
    loadRouteLines()
  }, [])

  // Runs every time the auto-refresh switch changes ([autoRefresh] at the end).
  // If it's on, reload the data every 30 seconds.
  useEffect(() => {
    if (!autoRefresh) return
    const timer = setInterval(loadData, 30000) // 30000 milliseconds = 30 seconds
    // React runs the function we return here when the switch changes again, which stops the timer
    return () => clearInterval(timer)
  }, [autoRefresh])

  return (
    <div className="page">
      {/* The black bar at the top */}
      <AppBar position="static" sx={{ bgcolor: 'black' }}>
        <Toolbar>
          <img src={charlieLogo} alt="Charlie logo" className="logo" />
          <Typography variant="h6">Where's Charlie?</Typography>

          {/* One button per tab. The selected tab gets a gray background.
              TABS.map(...) goes through the list and makes one Button for each tab.
              key gives each item a unique id, which React needs for lists.
              `a ? b : c` means: if a is true, use b, otherwise use c. */}
          <div className="tabs">
            {TABS.map((tab) => (
              <Button
                key={tab.value}
                onClick={() => setView(tab.value)}
                sx={{ color: 'white', bgcolor: view === tab.value ? '#444' : 'transparent' }}
              >
                {tab.label}
              </Button>
            ))}
          </div>
        </Toolbar>
      </AppBar>

      {/* Everything under the top bar */}
      <div className="map-area">
        {/* The map is always showing. Its line filters only show on the Live Map tab. */}
        <MapView vehicles={vehicles} routeLines={routeLines} showFilters={view === 'map'} />

        {/* The other tabs open a panel floating over the left side of the map.
            `condition && (...)` means: only show this when the condition is true. */}
        {view !== 'map' && (
          <Paper className="panel fade-in">
            {view === 'alerts' && <AlertsView alerts={alerts} />}
            {view === 'chart' && <ChartView vehicles={vehicles} />}
            {view === 'commute' && <MyCommuteView />}
          </Paper>
        )}

        {/* Refresh controls in the bottom-left corner.
            In onChange, `e` is the event: e.target is the switch, e.target.checked is on/off. */}
        <Paper className="controls">
          <Button variant="contained" size="small" onClick={loadData} disabled={loading}>
            {loading ? 'Loading...' : 'Refresh'}
          </Button>
          <FormControlLabel
            control={<Switch checked={autoRefresh} onChange={(e) => setAutoRefresh(e.target.checked)} />}
            label="Auto-refresh"
          />
          <span>Updated {lastUpdated}</span>
        </Paper>

        {/* A short description of the project in the top-right corner.
            target="_blank" opens the link in a new tab. */}
        <Paper className="about">
          <Typography variant="body2">
            <strong>Where's Charlie?</strong> shows every MBTA train in Boston live. See where they are, check
            service alerts, and save your stops to see when the next train is coming.
          </Typography>
          <Typography variant="body2" sx={{ mt: 1 }}>
            Check out my other projects:{' '}
            <a href="https://github.com/darkest-teddy" target="_blank" rel="noreferrer">
              github.com/darkest-teddy
            </a>
          </Typography>
        </Paper>

        {error && (
          <Alert severity="error" className="error">
            {error}
          </Alert>
        )}
      </div>
    </div>
  )
}

export default App
