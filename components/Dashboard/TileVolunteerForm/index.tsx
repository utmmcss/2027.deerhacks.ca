import EmojiPeopleIcon from '@mui/icons-material/EmojiPeople'
import Typography from '@mui/material/Typography'

import TileWindow from '@/components/Dashboard/TileWindow'

type Props = {
  href: string
  disabled?: boolean
}

const TileVolunteerForm = (props: Props) => {
  const { href, disabled = false } = props

  return (
    <TileWindow
      title="Volunteer Signup"
      icon={<EmojiPeopleIcon color="primary" fontSize="inherit" />}
      href={href}
      external
      disabled={disabled}
    >
      <Typography>
        {disabled
          ? 'Signup is unavailable while user is unverified'
          : 'Want to volunteer for DeerHacks? Apply to be a volunteer before February 22'}
      </Typography>
    </TileWindow>
  )
}

export default TileVolunteerForm
