import SupervisedUserCircleIcon from '@mui/icons-material/SupervisedUserCircle'
import Typography from '@mui/material/Typography'

import TileWindow from '@/components/Dashboard/TileWindow'

const TileUsersTable = () => {
  return (
    <TileWindow
      title="Staff: Users Table"
      icon={<SupervisedUserCircleIcon color="primary" fontSize="inherit" />}
      href="/dashboard/users"
    >
      <Typography variant="body2">Interact with User Data & Applications</Typography>
    </TileWindow>
  )
}

export default TileUsersTable
