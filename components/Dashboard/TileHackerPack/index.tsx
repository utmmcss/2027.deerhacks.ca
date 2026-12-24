import ElectricBoltIcon from '@mui/icons-material/ElectricBolt'
import Typography from '@mui/material/Typography'

import TileWindow from '@/components/Dashboard/TileWindow'
import { UserStatus } from '@/types/User'

type Props = {
  status: UserStatus
}

const TileHackerPack = (props: Props) => {
  const { status } = props

  const disabled = ['pending', 'registering', 'applied', 'selected', 'rejected'].includes(status)

  return (
    <TileWindow
      title="Hacker Pack"
      icon={<ElectricBoltIcon color="warning" fontSize="inherit" />}
      href="/hackerpack.pdf"
      external
      disabled={disabled}
    >
      <Typography>
        {disabled ? 'Coming Soon' : 'Your resource center for all things DeerHacks!'}
      </Typography>
    </TileWindow>
  )
}

export default TileHackerPack
