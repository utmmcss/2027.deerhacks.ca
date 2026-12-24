import LinkedInIcon from '@mui/icons-material/LinkedIn'
import Typography from '@mui/material/Typography'

import TileWindow from '@/components/Dashboard/TileWindow'

const TileLinkedIn = () => {
  return (
    <TileWindow
      title="LinkedIn"
      icon={<LinkedInIcon fontSize="inherit" sx={{ color: '#0a66c2' }} />}
      href="https://linkedin.com/company/deerhacks"
      external
    >
      <Typography variant="body2">@deerhacks</Typography>
    </TileWindow>
  )
}

export default TileLinkedIn
