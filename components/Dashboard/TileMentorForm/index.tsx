import EngineeringIcon from '@mui/icons-material/Engineering'
import Typography from '@mui/material/Typography'

import TileWindow from '@/components/Dashboard/TileWindow'

type Props = {
  href: string
  disabled?: boolean
}

const TileMentorForm = (props: Props) => {
  const { href, disabled = false } = props

  return (
    <TileWindow
      title="Mentor Signup"
      icon={<EngineeringIcon color="primary" fontSize="inherit" />}
      href={href}
      external
      disabled={disabled}
    >
      <Typography>
        {disabled
          ? 'Signup is unavailable while user is unverified'
          : 'Interested in mentoring hackers? Apply to be a mentor before February 22'}
      </Typography>
    </TileWindow>
  )
}

export default TileMentorForm
