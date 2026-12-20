import { Poppins } from 'next/font/google'

import { createTheme } from '@mui/material/styles'

const poppins = Poppins({ weight: ['400', '500', '600', '700'], subsets: ['latin'] })

export const base = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#90caf9',
      light: '#b3e5fc',
      dark: '#5d99c6',
    },
    secondary: {
      main: '#e9e9e9',
    },
    error: {
      main: '#ff574e',
    },
    warning: {
      main: '#ffa726',
    },
    info: {
      main: '#29b6f6',
    },
    success: {
      main: '#66bb6a',
    },
    text: {
      primary: '#fff',
      secondary: '#878789',
      disabled: 'rgba(255, 255, 255, 0.4)',
    },
    background: {
      default: 'hsl(222, 47%, 5%)',
      paper: 'hsl(222, 40%, 8%)',
    },
    divider: 'rgba(255, 255, 255, 0.1)',
    common: {
      white: '#e9e9e9',
      black: '#181818',
    },
  },
  breakpoints: {
    values: {
      xs: 0,
      sm: 576,
      md: 768,
      lg: 992,
      xl: 1200,
    },
  },
  spacing: 8,
  shape: {
    borderRadius: 8,
  },
  zIndex: {
    mobileStepper: 1000,
    fab: 1050,
    speedDial: 1050,
    appBar: 1100,
    drawer: 1200,
    modal: 1300,
    snackbar: 1400,
    tooltip: 1500,
  },
})

const typography = createTheme({
  typography: {
    fontFamily: `${poppins.style.fontFamily}, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`,
    fontSize: 14,
    htmlFontSize: 16,
    fontWeightLight: 300,
    fontWeightRegular: 400,
    fontWeightMedium: 500,
    fontWeightBold: 700,
    h1: {
      color: base.palette.text.primary,
      fontSize: '2rem',
      fontWeight: 600,
      letterSpacing: '-0.02em',
      '@media (min-width:900px)': {
        fontSize: '2.5rem',
      },
    },
    h2: {
      color: base.palette.text.primary,
      fontSize: '1.25rem',
      fontWeight: 600,
      letterSpacing: '-0.01em',
    },
    h3: {
      color: base.palette.text.primary,
      fontSize: '1rem',
      fontWeight: 500,
      letterSpacing: '-0.005em',
    },
    subtitle1: {
      marginBottom: '1rem',
    },
    subtitle2: {
      marginBottom: '1rem',
    },
    body1: {
      color: base.palette.text.secondary,
      fontSize: '0.9375rem',
      lineHeight: 1.6,
      letterSpacing: '0.01em',
    },
    body2: {
      color: 'rgba(255, 255, 255, 0.7)',
      fontSize: '0.875rem',
      lineHeight: 1.5,
    },
    caption: {
      color: base.palette.text.secondary,
    },
    button: {
      fontWeight: 500,
      textTransform: 'none',
      letterSpacing: '0.02em',
    },
  },
}).typography

// While the monitor is on, pop-ups render inside its screen (components/Monitor) instead of <body>.
const screenPortal = () =>
  (document.documentElement.dataset.monitor === 'active' && document.getElementById('monitor-portal')) ||
  document.body

const theme = createTheme(base, {
  typography: typography,
  components: {
    // Modal covers Dialog and Drawer; Popover (which picks the anchor's <body> unless told otherwise)
    // covers Menu and Select; Popper covers Tooltip, Autocomplete and DataGrid menus.
    MuiModal: { defaultProps: { container: screenPortal } },
    MuiPopover: { defaultProps: { container: screenPortal } },
    MuiPopper: { defaultProps: { container: screenPortal } },
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: base.palette.background.default,
          color: base.palette.text.primary,
        },
        img: {
          pointerEvents: 'none',
          webkitUserSelect: 'none',
          userSelect: 'none',
        },
        input: {
          '&:-webkit-autofill': {
            WebkitBoxShadow: `0 0 0 100px ${base.palette.background.default} inset !important`,
            WebkitTextFillColor: `${base.palette.text.primary} !important`,
          },
        },
      },
    },
    MuiButton: {
      defaultProps: {
        size: 'large',
        color: 'secondary',
      },
      styleOverrides: {
        root: {
          gap: '0.5rem',
          padding: '0.75rem 1.5rem',
          minWidth: 0,
        },
      },
      variants: [
        {
          props: { variant: 'outlined' },
          style: {
            borderRadius: '1rem',
          },
        },
      ],
    },
    MuiDivider: {
      defaultProps: {
        flexItem: true,
      },
      styleOverrides: {
        root: {
          borderColor: base.palette.primary.main,
          opacity: 0.1,
        },
      },
    },
    MuiLink: {
      defaultProps: {
        color: 'secondary',
        underline: 'none',
      },
      styleOverrides: {
        root: {
          transition: 'opacity 0.2s ease',
          opacity: 0.5,
          '&:hover': {
            opacity: 1,
          },
        },
      },
    },
    MuiContainer: {
      styleOverrides: {
        root: ({ ownerState }: any) => ({
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          position: 'relative',
          padding: '2rem 1rem',
          gap: '1rem',
          ...(ownerState?.maxWidth === 'lg' && {
            maxWidth: 1400,
            [base.breakpoints.up('lg')]: {
              maxWidth: 1140,
              padding: '2rem',
            },
            [base.breakpoints.up('xl')]: {
              maxWidth: 1320,
            },
          }),
        }),
      },
    },
    MuiTypography: {
      styleOverrides: {
        root: {
          '& code': {
            color: base.palette.text.primary,
            backgroundColor: 'rgba(255,255,255,0.1)',
            padding: '0.15rem 0.25rem',
            borderRadius: '0.25rem',
            fontSize: '0.8rem',
          },
          '&.formError': {
            color: base.palette.error.main,
            fontSize: '0.75rem',
            margin: '3px 14px 0',
          },
        },
      },
    },
    MuiAccordion: {
      defaultProps: {
        square: true,
        disableGutters: true,
        elevation: 0,
      },
      styleOverrides: {
        root: {
          borderRadius: base.shape.borderRadius,
          backgroundColor: 'transparent',
          overflow: 'hidden',
          '&:before': {
            display: 'none',
          },
        },
      },
    },
    MuiAccordionSummary: {
      styleOverrides: {
        root: {
          padding: '0',
          gap: '1rem',
          borderRadius: base.shape.borderRadius,
          transition: 'all 0.2s ease',
          '&:hover, &:focus-visible': {
            '@media (hover: hover)': {
              padding: '0 1rem',
              backgroundColor: 'rgba(255,255,255,0.03)',
            },
          },
        },
        content: {
          '& .MuiTypography-root': {
            color: base.palette.text.primary,
          },
        },
        expandIconWrapper: {
          transition: 'transform 0.2s ease',
          '&.Mui-expanded': {
            transform: 'rotate(-135deg)',
          },
        },
      },
    },
    MuiAccordionDetails: {
      styleOverrides: {
        root: {
          padding: '1rem',
          color: base.palette.text.secondary,
        },
      },
    },
    MuiCollapse: {
      styleOverrides: {
        root: {
          transition: 'all 0.2s ease',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          boxShadow: 'none',
          backgroundColor: 'transparent',
          color: base.palette.text.primary,
        },
      },
    },
    MuiChip: {
      defaultProps: {
        variant: 'outlined',
      },
    },
    MuiAlert: {
      defaultProps: {
        variant: 'outlined',
      },
      styleOverrides: {
        root: {
          textAlign: 'left',
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          borderRadius: 4,
          backgroundColor: base.palette.common.white,
          color: base.palette.common.black,
        },
        arrow: {
          '&:before': {
            backgroundColor: base.palette.common.white,
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 2 * base.shape.borderRadius,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          height: '100%',
          background: 'rgba(30, 30, 35, 0.6)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '16px',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            border: '1px solid rgba(255, 255, 255, 0.15)',
            transform: 'translateY(-2px)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
          },
        },
      },
    },
    MuiCardActionArea: {
      styleOverrides: {
        root: {
          height: '100%',
        },
      },
    },
    MuiCardContent: {
      styleOverrides: {
        root: {
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: '1rem',
          padding: '1.5rem',
          '&:last-child': {
            paddingBottom: '1.5rem',
          },
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        fullWidth: true,
      },
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            backgroundColor: 'rgba(255, 255, 255, 0.03)',
            borderRadius: '12px',
            '&:hover': {
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
            },
            '&.Mui-focused': {
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
            },
          },
        },
      },
    },
    MuiInputBase: {
      styleOverrides: {
        root: {
          '& .capitalize': {
            textTransform: 'capitalize',
          },
          '& .lowercase': {
            textTransform: 'lowercase',
          },
        },
        input: {
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        root: {
          height: 'fit-content',
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          whiteSpace: 'normal',
        },
      },
    },
    MuiCheckbox: {
      styleOverrides: {
        root: {
          '&.MuiCheckbox-colorError': {
            color: base.palette.error.main,
          },
        },
      },
    },
    MuiDialogContent: {
      styleOverrides: {
        root: {
          padding: '1rem',
        },
      },
    },
    MuiDialogActions: {
      styleOverrides: {
        root: {
          padding: '1rem',
        },
      },
    },
    MuiAutocomplete: {
      defaultProps: {
        fullWidth: true,
      },
    },
    MuiFormControlLabel: {
      styleOverrides: {
        root: {
          userSelect: 'none',
        },
      },
    },
    MuiSnackbar: {
      styleOverrides: {
        root: {
          inset: 'auto 1rem 1rem',
        },
      },
    },
    MuiDataGrid: {
      styleOverrides: {
        root: {
          width: '100%',
          '& .MuiDataGrid-columnHeaders:hover .MuiDataGrid-columnHeadersInner div .MuiDataGrid-columnHeader:last-child .MuiDataGrid-columnSeparator':
            {
              display: 'none',
            },
          '& .MuiDataGrid-columnHeader:focus': {
            outline: 'none',
          },
          '& .MuiDataGrid-columnHeader:focus-visible': {
            outline: 'none',
          },
          '& .MuiDataGrid-columnHeader:focus-within': {
            outline: 'none',
          },
          '& .MuiDataGrid-columnHeaderTitle': {
            userSelect: 'none',
            color: base.palette.text.primary,
          },
        },
        cell: {
          transition: 'background-color 0.25s ease',
          '&.modified': {
            backgroundColor: 'rgba(255, 267, 38, 0.15)',
          },
        },
        main: {
          margin: '0 1rem',
        },
      },
    },
    MuiTablePagination: {
      styleOverrides: {
        root: {
          padding: '0 !important',
          '& .MuiToolbar-root': {
            padding: '0 !important',
          },
        },
        displayedRows: {
          marginBlockStart: '0 !important',
          marginBlockEnd: '0 !important',
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          borderRadius: '0.5rem 0.5rem 0 0',
        },
      },
    },
  },
})

export default theme
