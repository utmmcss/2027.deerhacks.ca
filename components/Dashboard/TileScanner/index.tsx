import QrCodeIcon from '@mui/icons-material/QrCode'
import Typography from '@mui/material/Typography'

import TileWindow from '@/components/Dashboard/TileWindow'

const TileScanner = () => {
  return (
    <TileWindow
      title="Staff: QR Scanner"
      icon={<QrCodeIcon color="primary" fontSize="inherit" />}
      href="/dashboard/scanner"
    >
      <Typography variant="body2">QR Scanner for Sign-ins</Typography>
    </TileWindow>
  )
}

export default TileScanner
