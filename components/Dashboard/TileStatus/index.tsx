import InfoIcon from '@mui/icons-material/Info'
import Typography from '@mui/material/Typography'

import TileWindow from '@/components/Dashboard/TileWindow'
import { UserStatus, UserStatusDescription } from '@/types/User'

type Props = {
  status: UserStatus
}

const TileStatus = (props: Props) => {
  const { status } = props

  return (
    <TileWindow
      title={`Status / ${status.title()}`}
      icon={<InfoIcon color={UserStatusDescription[status][0]} fontSize="inherit" />}
    >
      <Typography variant="body2">{UserStatusDescription[status][1]}</Typography>
    </TileWindow>
  )
}

export default TileStatus
