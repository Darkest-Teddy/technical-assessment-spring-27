// The Material UI theme: sets the colors and font for every MUI component.
import { createTheme } from '@mui/material/styles'

const theme = createTheme({
  palette: {
    primary: { main: '#003da5' }, // MBTA Blue: buttons, selected chips, switch
    error: { main: '#da291c' },   // MBTA Red: errors, delete button, severe alerts
  },
  typography: {
    fontFamily: "'DM Sans', Helvetica, Arial, sans-serif", // loaded in index.html
    button: { textTransform: 'none' }, // MUI buttons are ALL CAPS by default; this turns that off
  },
})

export default theme
