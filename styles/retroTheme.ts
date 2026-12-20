import { createTheme } from '@mui/material/styles'

import theme from './theme'

const ink = '#000000'
const inkSoft = '#3d3d3d'

// Light Windows XP version of the base theme for public pages (beige windows on a
// black desktop). The base typography bakes in white text colours, so those are restated.
const light = createTheme({ palette: { mode: 'light' } })

const retroMuiTheme = createTheme(theme, {
  palette: {
    mode: 'light',
    action: light.palette.action,
    primary: light.palette.augmentColor({
      color: { main: '#0b5bd3', contrastText: '#ffffff' },
      name: 'primary',
    }),
    secondary: light.palette.augmentColor({
      color: { main: '#245edb', contrastText: '#ffffff' },
      name: 'secondary',
    }),
    error: { main: '#b00020' },
    warning: { main: '#8a5a00' },
    info: { main: '#0b5bd3' },
    success: { main: '#1a7a2e' },
    text: { primary: ink, secondary: inkSoft, disabled: 'rgba(0, 0, 0, 0.45)' },
    background: { default: '#000000', paper: '#ECE9D8' },
    divider: 'rgba(0, 0, 0, 0.2)',
    common: { white: '#FFFFFF', black: '#000000' },
  },
  shape: { borderRadius: 0 },
  typography: {
    fontFamily: "Tahoma, Verdana, 'Segoe UI', sans-serif",
    h1: { color: ink, fontFamily: 'VT323, monospace' },
    h2: { color: ink, fontFamily: 'VT323, monospace' },
    h3: { color: ink, fontFamily: 'VT323, monospace' },
    body1: { color: inkSoft },
    body2: { color: inkSoft },
    caption: { color: inkSoft },
  },
  components: {
    MuiDivider: { styleOverrides: { root: { borderColor: 'rgba(0,0,0,0.2)' } } },
    MuiLink: { styleOverrides: { root: { opacity: 1, textDecoration: 'underline' } } },
    MuiTypography: {
      styleOverrides: {
        root: { '& code': { color: ink, backgroundColor: 'rgba(0,0,0,0.06)' } },
      },
    },
    MuiAccordionSummary: {
      styleOverrides: {
        root: {
          '&:hover, &:focus-visible': {
            '@media (hover: hover)': { backgroundColor: 'rgba(0,0,0,0.05)' },
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          background: '#ECE9D8',
          backdropFilter: 'none',
          WebkitBackdropFilter: 'none',
          border: '1px solid #aca899',
          '&:hover': { border: '1px solid #aca899', transform: 'none', boxShadow: 'none' },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            backgroundColor: '#ffffff',
            '&:hover, &.Mui-focused': { backgroundColor: '#ffffff' },
          },
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: { backgroundColor: '#ffffe1', color: ink, border: '1px solid #000' },
        arrow: { color: '#ffffe1' },
      },
    },
  },
})

export default retroMuiTheme
