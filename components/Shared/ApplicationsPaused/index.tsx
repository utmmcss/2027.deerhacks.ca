import DesktopScreen from '@/components/Retro/DesktopScreen'
import MessageBox from '@/components/Retro/MessageBox'

type Props = {
  buttonLink?: string
}

const ApplicationsPaused = ({ buttonLink = '/dashboard' }: Props) => (
  <DesktopScreen title="Applications Paused">
    <MessageBox
      title="DeerHacks Applications"
      kind="warning"
      heading="Applications paused"
      actions={[{ label: 'Go Back', href: buttonLink }]}
    >
      <p className="m-0">
        Applications are temporarily paused while we review things. Please check back in a few
        moments.
      </p>
    </MessageBox>
  </DesktopScreen>
)

export default ApplicationsPaused
