import CloseIcon from '@mui/icons-material/Close'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Grow from '@mui/material/Grow'
import IconButton from '@mui/material/IconButton'

import { useAPI } from '@/contexts/API'
import { UserStatus } from '@/types/User'
import { QRCodeSVG } from 'qrcode.react'

type Props = {
  status: UserStatus
  qrCode: string
  open: boolean
  setOpen: (open: boolean) => void
}

const ModalQRCode = (props: Props) => {
  const { status, open, qrCode, setOpen } = props

  const api = useAPI()

  const handleClose = () => {
    setOpen(false)
    if (status === 'accepted') {
      // Refetch if user signs in
      api.queryClient.invalidateQueries({ queryKey: ['userGet'] })
    }
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      TransitionComponent={Grow}
      PaperProps={{
        sx: {
          m: '1rem',
          maxHeight: 'calc(100% - 2rem)',
          width: 'calc(100% - 2rem)',
        },
      }}
      maxWidth="xs"
    >
      <DialogTitle>My QR Code</DialogTitle>
      <IconButton onClick={handleClose} aria-label="Close">
        <CloseIcon />
      </IconButton>
      <DialogContent>
        <Box component="div" display="flex" flexDirection="column" gap="1rem">
          <Alert severity="info">Turn up your brightness for sign-ins.</Alert>
          <Box component="div" display="flex" sx={{ border: '1px solid #7f9db9' }}>
            <QRCodeSVG
              value={qrCode}
              includeMargin
              bgColor="#fff"
              fgColor="#000"
              style={{ height: 'auto', width: '100%' }}
            />
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  )
}

export default ModalQRCode
