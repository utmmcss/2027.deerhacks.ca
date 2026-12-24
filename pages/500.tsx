import DesktopScreen from '@/components/Retro/DesktopScreen'
import MessageBox from '@/components/Retro/MessageBox'

const Error500Page = () => (
  <DesktopScreen title="500">
    <MessageBox
      title="Error 500"
      kind="error"
      heading="Something went wrong"
      actions={[{ label: 'Go Home', href: '/' }]}
    >
      <p className="m-0">Oops! Looks like something went wrong.</p>
    </MessageBox>
  </DesktopScreen>
)

export default Error500Page
