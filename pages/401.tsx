import DesktopScreen from '@/components/Retro/DesktopScreen'
import MessageBox from '@/components/Retro/MessageBox'

const Error401Page = () => (
  <DesktopScreen title="401">
    <MessageBox
      title="Error 401"
      kind="error"
      heading="Unauthorized"
      actions={[{ label: 'Go Home', href: '/' }]}
    >
      <p className="m-0">Unauthorized, please login.</p>
    </MessageBox>
  </DesktopScreen>
)

export default Error401Page
