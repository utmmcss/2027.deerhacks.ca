import { createTheme } from '@mui/material/styles'

import retroMuiTheme from './retroTheme'

const ink = '#000000'
const inkSoft = '#3d3d3d'
const face = '#ece9d8'
const edge = '#aca899'
const fieldEdge = '#7f9db9'
const blue = '#0b5bd3'
const tahoma = "Tahoma, Verdana, 'Segoe UI', sans-serif"
const pixel = "'VT323', monospace"
const titleFont = "W95FA, Tahoma, sans-serif"
// These match .win-window, .win-titlebar and .win-titlebar-btn in retro.css.
const titleBar = 'linear-gradient(#0058e6 calc(100% - 2px), #0046b8 0)'
const windowFrame = [
  '0 -2px #5b9bff',
  '0 2px #0058e6',
  '-2px 0 #0058e6',
  '2px 0 #0058e6',
  '0 0 0 2px #0a1f6b',
  '0 -4px #0a1f6b',
  '0 4px #0a1f6b',
  '-4px 0 #0a1f6b',
  '4px 0 #0a1f6b',
  '6px 6px 0 2px rgb(0 0 0 / 0.35)',
].join(', ')
// global.css gives every scrollbar the dark site colours.
const scrollbars = {
  '&::-webkit-scrollbar, & ::-webkit-scrollbar': { width: 14, height: 14 },
  '&::-webkit-scrollbar-track, & ::-webkit-scrollbar-track': { background: '#f5f4ea' },
  '&::-webkit-scrollbar-corner, & ::-webkit-scrollbar-corner': { background: '#f5f4ea' },
  '&::-webkit-scrollbar-thumb, & ::-webkit-scrollbar-thumb': {
    background: '#c1d2ee',
    border: '1px solid #98b0e0',
    borderRadius: 2,
  },
}
const plainPaper = { borderRadius: 0, backgroundColor: face, backgroundImage: 'none', ...scrollbars }

const light = createTheme({ palette: { mode: 'light', tonalOffset: 0.2 } })
const tone = (main: string) =>
  light.palette.augmentColor({ color: { main, contrastText: '#ffffff' } })

const heading = (fontSize: string) => ({
  color: ink,
  fontFamily: pixel,
  fontWeight: 400,
  letterSpacing: 0,
  lineHeight: 1.1,
  fontSize,
  '@media (min-width:900px)': { fontSize },
})

// Windows XP controls for the dashboard. Lives in the MUI theme rather than in retro.css because
// dialogs, menus and tooltips render outside .retro-theme and still have to look like this.
const xpMuiTheme = createTheme(retroMuiTheme, {
  palette: {
    error: tone('#b00020'),
    warning: tone('#8a5a00'),
    info: tone(blue),
    success: tone('#1a7a2e'),
  },
  typography: {
    h1: heading('2.25rem'),
    h2: heading('1.75rem'),
    h3: heading('1.5rem'),
    h4: heading('1.5rem'),
    h5: heading('1.375rem'),
    h6: heading('1.375rem'),
    subtitle1: { color: ink, fontFamily: tahoma, fontWeight: 700, fontSize: '0.875rem' },
    subtitle2: { color: ink, fontFamily: tahoma, fontWeight: 700, fontSize: '0.8125rem' },
    body1: {
      color: ink,
      fontFamily: tahoma,
      fontSize: '0.875rem',
      lineHeight: 1.5,
      letterSpacing: 0,
    },
    body2: { color: inkSoft, fontFamily: tahoma, fontSize: '0.8125rem', lineHeight: 1.45 },
    caption: { color: inkSoft, fontFamily: tahoma },
    overline: { fontFamily: tahoma },
    button: { fontFamily: tahoma, fontWeight: 400, letterSpacing: 0 },
  },
  components: {
    MuiButton: {
      defaultProps: { size: 'medium', disableElevation: true },
      variants: [],
      styleOverrides: {
        root: {
          minWidth: 75,
          minHeight: 28,
          padding: '4px 14px',
          border: '1px solid #003c74',
          borderRadius: 3,
          background: `linear-gradient(to bottom, #fff, ${face} 85%, #d6d0c0)`,
          color: ink,
          fontSize: '0.8125rem',
          lineHeight: 1.4,
          '&:hover': {
            border: '1px solid #003c74',
            background: `linear-gradient(to bottom, #fff, ${face} 85%, #d6d0c0)`,
            boxShadow: 'inset 0 0 0 2px #f9b94a',
          },
          '&:active': { background: `linear-gradient(to bottom, #d6d0c0, ${face})` },
          '&:focus-visible': { outline: `2px solid ${blue}`, outlineOffset: 1 },
          '&.Mui-disabled': { color: '#8a8778', borderColor: edge, background: '#f5f4ea' },
        },
        // The default button of a window keeps XP's blue inner ring.
        contained: { boxShadow: 'inset 0 0 0 2px #a9c6f5' },
        containedError: { color: '#b00020' },
        outlinedError: { color: '#b00020' },
        textError: { color: '#b00020' },
      },
    },
    MuiIconButton: { styleOverrides: { root: { borderRadius: 3 } } },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 3, fontFamily: tahoma },
        outlined: { backgroundColor: '#ffffff' },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          border: `1px solid ${edge}`,
          backgroundColor: '#ffffe1',
          color: ink,
          fontSize: '0.8125rem',
        },
      },
    },
    MuiCard: { styleOverrides: { root: { borderRadius: 0 } } },
    MuiPaper: { styleOverrides: { root: { borderRadius: 0 } } },
    MuiMenu: { styleOverrides: { paper: { ...plainPaper, border: `1px solid ${edge}` } } },
    MuiPopover: {
      styleOverrides: {
        paper: { ...plainPaper, backgroundColor: '#ffffff', border: `1px solid ${edge}` },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          fontSize: '0.8125rem',
          minHeight: 28,
          '&:hover, &.Mui-focusVisible, &.Mui-selected, &.Mui-selected:hover, &.Mui-selected.Mui-focusVisible':
            { backgroundColor: '#316ac5', color: '#ffffff' },
          '&:hover *, &.Mui-focusVisible *, &.Mui-selected *': { color: '#ffffff !important' },
        },
      },
    },
    MuiAutocomplete: {
      styleOverrides: {
        paper: { ...plainPaper, backgroundColor: '#ffffff', border: `1px solid ${edge}` },
        option: {
          fontSize: '0.8125rem',
          '&.Mui-focused.MuiAutocomplete-option, &[aria-selected="true"].MuiAutocomplete-option': {
            backgroundColor: '#316ac5',
            color: '#ffffff',
          },
        },
      },
    },
    // Dialogs are XP windows: blue frame, blue title bar, red close button.
    MuiDialog: {
      styleOverrides: {
        paper: {
          ...plainPaper,
          overflowX: 'hidden',
          boxShadow: windowFrame,
          '& > .MuiDialogTitle-root': {
            flex: 'none',
            minHeight: 30,
            padding: '6px 36px 6px 10px',
            background: titleBar,
            textShadow: '0.08em 0 #ffffff',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            '&, & *': {
              color: '#ffffff',
              fontFamily: titleFont,
              fontSize: 20,
              letterSpacing: '0.08em',
              fontWeight: 400,
              lineHeight: '18px',
            },
          },
          '& > .MuiIconButton-root': {
            position: 'absolute',
            top: 4,
            right: 3,
            zIndex: 1,
            width: 22,
            height: 22,
            padding: 0,
            border: '2px solid #ffffff',
            borderRadius: 0,
            background: '#e04a2a',
            boxShadow: 'inset 2px 2px #f58d6c, inset -2px -2px #a82a14',
            clipPath: 'var(--pixel-corners)',
            color: '#ffffff',
            '&:hover': { filter: 'brightness(1.12)' },
            '&:focus-visible': { outline: '2px solid #ffe14a', outlineOffset: -2 },
            '& svg': { fontSize: 16 },
          },
          '& > .MuiIconButton-root.xp-back': {
            left: 3,
            right: 'auto',
            background: '#2f6fe8',
            boxShadow: 'inset 2px 2px #6ba3ff, inset -2px -2px #1446b0',
            '& ~ .MuiDialogTitle-root': { paddingLeft: 34 },
          },
        },
      },
    },
    MuiDrawer: { styleOverrides: { paper: plainPaper } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          backgroundColor: '#ffffff',
          fontSize: '0.875rem',
          '& .MuiOutlinedInput-notchedOutline': { borderColor: fieldEdge },
          '&:hover:not(.Mui-focused):not(.Mui-error):not(.Mui-disabled) .MuiOutlinedInput-notchedOutline':
            { borderColor: blue },
          '&.Mui-disabled': { backgroundColor: '#f5f4ea' },
          '& input:-webkit-autofill': {
            WebkitBoxShadow: '0 0 0 100px #ffffff inset !important',
            WebkitTextFillColor: `${ink} !important`,
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: { root: { '& .MuiOutlinedInput-root': { borderRadius: 0 } } },
    },
    MuiTypography: { styleOverrides: { root: { '&.formError': { color: '#b00020' } } } },
    MuiAccordion: {
      styleOverrides: {
        root: { borderRadius: 0, border: `1px solid ${edge}`, backgroundColor: '#ffffff' },
      },
    },
    MuiAccordionSummary: {
      styleOverrides: {
        root: {
          minHeight: 34,
          padding: '0 10px',
          borderRadius: 0,
          background: 'linear-gradient(to right, #ffffff, #c6d3f7)',
          '&:hover, &:focus-visible': {
            '@media (hover: hover)': { padding: '0 10px', backgroundColor: 'transparent' },
          },
        },
        content: {
          margin: '8px 0',
          '& .MuiTypography-root': { color: '#215dc6', fontWeight: 700 },
        },
      },
    },
    MuiAccordionDetails: { styleOverrides: { root: { color: ink } } },
    MuiAppBar: { styleOverrides: { root: { color: ink } } },
    MuiTab: { styleOverrides: { root: { borderRadius: '3px 3px 0 0' } } },
    MuiPaginationItem: { styleOverrides: { root: { borderRadius: 3 } } },
    MuiDataGrid: {
      styleOverrides: {
        root: {
          ...scrollbars,
          border: 0,
          fontFamily: tahoma,
          fontSize: '0.75rem',
          color: ink,
          '& .MuiDataGrid-columnHeaderTitle': { color: ink, fontWeight: 400 },
          '& .MuiDataGrid-withBorderColor': { borderColor: '#d8d4c2' },
        },
        // An outline, because a border narrows the rows and leaves them 2px short of fitting.
        main: {
          backgroundColor: '#ffffff',
          outline: `1px solid ${fieldEdge}`,
          outlineOffset: -1,
        },
        columnHeaders: {
          borderRadius: 0,
          background: `linear-gradient(to bottom, #ffffff, ${face} 80%, #d6d0c0)`,
        },
        row: {
          '&:hover': { backgroundColor: '#eef3fc' },
          '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: '#c1d2ee' },
        },
        cell: { '&.modified': { backgroundColor: '#fff2a8' } },
      },
    },
  },
})

export default xpMuiTheme
