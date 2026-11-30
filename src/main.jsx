// Entry point: this is the first JavaScript file that runs.
// It finds <div id="root"> in index.html and puts our <App /> inside it.
import { createRoot } from 'react-dom/client'
import { ThemeProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import 'leaflet/dist/leaflet.css' // Leaflet's own styles, needed for the map to display correctly
import './index.css'             // our styles
import theme from './theme.js'
import App from './App.jsx'

// ThemeProvider gives every MUI component our MBTA theme (see theme.js).
// CssBaseline resets the browser's default styles and applies the theme's font.
createRoot(document.getElementById('root')).render(
  <ThemeProvider theme={theme}>
    <CssBaseline />
    <App />
  </ThemeProvider>
)
