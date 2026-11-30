// My Commute tab: save your stops to the database, and see the next trains at each one.
// The database requests themselves are in database.js.
import { useState, useEffect } from 'react'
import { Typography, TextField, MenuItem, Button, Alert } from '@mui/material'
import { databaseReady, getAllStops, getSavedStops, saveStop, deleteSavedStop } from '../database.js'
import CommuteStop from './CommuteStop.jsx'

function MyCommuteView() {
  const [allStops, setAllStops] = useState([])     // every station, for the dropdown
  const [savedStops, setSavedStops] = useState([]) // the stops the user saved
  const [stopId, setStopId] = useState('')         // the station picked in the dropdown
  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  async function loadAllStops() {
    try {
      setAllStops(await getAllStops())
    } catch (err) {
      setError(err.message)
    }
  }

  async function loadSavedStops() {
    try {
      setSavedStops(await getSavedStops())
    } catch (err) {
      setError(err.message)
    }
  }

  // Load both lists when this tab opens.
  useEffect(() => {
    if (databaseReady) {
      loadAllStops()
      loadSavedStops()
    }
  }, [])

  // Runs when the form is submitted.
  async function addStop(e) {
    e.preventDefault() // stops the browser from reloading the page
    if (stopId === '') {
      return // nothing picked yet
    }
    try {
      await saveStop(stopId, note.trim())
      // Clear the form, then reload the list so the new stop shows up
      setStopId('')
      setNote('')
      loadSavedStops()
    } catch (err) {
      setError(err.message)
    }
  }

  async function removeStop(id) {
    try {
      await deleteSavedStop(id)
      loadSavedStops() // reload the list so the deleted stop disappears
    } catch (err) {
      setError(err.message)
    }
  }

  // If the .env keys aren't set up, show a message instead of the form.
  if (!databaseReady) {
    return <Alert severity="info">The database isn't set up yet. Add your Supabase keys to a .env file.</Alert>
  }

  return (
    <div>
      <Typography variant="h6">My Commute</Typography>

      <form onSubmit={addStop} className="form">
        {/* A dropdown, so you can only pick a real station */}
        <TextField select label="Stop" size="small" value={stopId} onChange={(e) => setStopId(e.target.value)}>
          {allStops.map((stop) => (
            <MenuItem key={stop.id} value={stop.id}>
              {stop.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField label="Note (optional)" size="small" value={note} onChange={(e) => setNote(e.target.value)} />
        <Button type="submit" variant="contained">
          Save stop
        </Button>
      </form>

      {error && <Alert severity="error">{error}</Alert>}
      {savedStops.length === 0 && <p>No saved stops yet.</p>}

      {savedStops.map((saved) => (
        <CommuteStop
          key={saved.id}
          stopId={saved.stop_id}
          name={saved.stops.name}
          note={saved.note}
          onDelete={() => removeStop(saved.id)}
        />
      ))}
    </div>
  )
}

export default MyCommuteView
