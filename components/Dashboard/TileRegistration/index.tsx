import AdjustIcon from '@mui/icons-material/Adjust'
import Typography from '@mui/material/Typography'

import TileWindow from '@/components/Dashboard/TileWindow'
import { useFeatureToggle } from '@/contexts/FeatureToggle'
import { UserStatus } from '@/types/User'

type Props = {
  status: UserStatus
}

const TileRegistration = (props: Props) => {
  const { status } = props

  const { toggles } = useFeatureToggle()

  const disabledUser = ['pending', 'rejected'].includes(status)
  const paused = toggles.applicationsPaused
  const disabled = paused || disabledUser || (!toggles.signupHacker && status === 'registering')
  const noApplication = ['admin', 'moderator', 'guest', 'volunteer'].includes(status)

  return (
    <TileWindow
      title="Register"
      icon={<AdjustIcon color="error" fontSize="inherit" />}
      href="/dashboard/registration"
      disabled={disabled || noApplication}
    >
      <Typography>
        {paused
          ? 'Applications are temporarily paused. Please check back soon.'
          : disabled
            ? `Registration is closed ${
                status === 'pending'
                  ? 'while email is unverified'
                  : 'during this time. Thanks for checking our DeerHacks!'
              }`
            : status === 'registering'
              ? 'Get started on your registration for DeerHacks! Hacker applications are open until February 12'
              : noApplication
                ? `${status.title()}s cannot register as hackers`
                : 'Revisit your application to DeerHacks'}
      </Typography>
    </TileWindow>
  )
}

export default TileRegistration
