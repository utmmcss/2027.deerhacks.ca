import InstagramIcon from '@mui/icons-material/Instagram'
import Typography from '@mui/material/Typography'

import TileWindow from '@/components/Dashboard/TileWindow'

const TileInstagram = () => {
  return (
    <TileWindow
      title="Instagram"
      icon={<InstagramIcon fontSize="inherit" sx={{ color: '#c13584' }} />}
      href="https://instagram.com/deerhacks"
      external
    >
      <Typography variant="body2">@deerhacks</Typography>
    </TileWindow>
  )
}

export default TileInstagram
