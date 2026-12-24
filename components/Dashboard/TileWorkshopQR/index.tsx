import QrCode2Icon from '@mui/icons-material/QrCode2'
import Typography from '@mui/material/Typography'

import TileWindow from '@/components/Dashboard/TileWindow'

const TileWorkshopQR = () => {
  return (
    <TileWindow
      title="Staff: Workshop QR"
      icon={<QrCode2Icon color="primary" fontSize="inherit" />}
      href="/dashboard/workshop-qr"
    >
      <Typography variant="body2">Workshop QR Display</Typography>
    </TileWindow>
  )
}

export default TileWorkshopQR
