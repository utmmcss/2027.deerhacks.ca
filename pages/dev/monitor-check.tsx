import Head from 'next/head'
import { useState } from 'react'

import Autocomplete from '@mui/material/Autocomplete'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Drawer from '@mui/material/Drawer'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { DataGrid } from '@mui/x-data-grid'

import { useToast } from '@/contexts/Toast'

/** Development-only page: one of each pop-up, to check they stay inside the monitor's screen. */
export const getStaticProps = () =>
  process.env.NODE_ENV === 'production' ? { notFound: true } : { props: {} }

const rows = [1, 2, 3].map((id) => ({ id, name: `Hacker ${id}`, team: `Team ${id}` }))
const columns = [
  { field: 'name', headerName: 'Name', width: 160 },
  { field: 'team', headerName: 'Team', width: 160 },
]

const MonitorCheck = () => {
  const [dialog, setDialog] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const [menu, setMenu] = useState<HTMLElement | null>(null)
  const [choice, setChoice] = useState('one')
  const { setToast } = useToast()

  return (
    <>
      <Head>
        <title>Monitor check | DeerHacks</title>
      </Head>
      <Stack component="main" spacing={3} sx={{ p: 4, minHeight: 'var(--screen-h)' }}>
        <Typography variant="h1">Monitor pop-up check</Typography>
        <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
          <Button variant="contained" onClick={() => setDialog(true)}>
            Dialog
          </Button>
          <Button variant="contained" onClick={() => setDrawer(true)}>
            Drawer
          </Button>
          <Button variant="contained" onClick={(e) => setMenu(e.currentTarget)}>
            Menu
          </Button>
          <Tooltip title="Tooltip inside the screen">
            <Button variant="outlined">Tooltip</Button>
          </Tooltip>
          <Button variant="outlined" onClick={() => setToast({ type: 'success', message: 'Toast inside the screen' })}>
            Toast
          </Button>
        </Stack>
        <Select value={choice} onChange={(e) => setChoice(e.target.value)} sx={{ width: 200 }}>
          <MenuItem value="one">Select one</MenuItem>
          <MenuItem value="two">Select two</MenuItem>
        </Select>
        <Autocomplete
          options={['Frontend', 'Backend', 'Hardware', 'Design']}
          sx={{ width: 260 }}
          renderInput={(params) => <TextField {...params} label="Autocomplete" />}
        />
        <div style={{ height: 260, width: 360 }}>
          <DataGrid rows={rows} columns={columns} />
        </div>
      </Stack>

      <Dialog open={dialog} onClose={() => setDialog(false)}>
        <DialogTitle>Dialog</DialogTitle>
        <DialogContent>Clipped to the screen, never over the bezel.</DialogContent>
        <DialogActions>
          <Button onClick={() => setDialog(false)}>Close</Button>
        </DialogActions>
      </Dialog>
      <Drawer anchor="right" open={drawer} onClose={() => setDrawer(false)}>
        <Typography sx={{ p: 4, width: 260 }}>Drawer</Typography>
      </Drawer>
      <Menu anchorEl={menu} open={!!menu} onClose={() => setMenu(null)}>
        <MenuItem onClick={() => setMenu(null)}>Menu item</MenuItem>
      </Menu>
    </>
  )
}

export default MonitorCheck
