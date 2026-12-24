import DesktopScreen from '@/components/Retro/DesktopScreen'
import MessageBox from '@/components/Retro/MessageBox'

const Error404Page = () => (
  <DesktopScreen title="404">
    <MessageBox
      title="Error 404"
      kind="warning"
      heading="Page not found"
      actions={[{ label: 'Go Home', href: '/' }]}
    >
      <p className="m-0">Oops! Looks like this page doesn&apos;t exist.</p>
    </MessageBox>
  </DesktopScreen>
)

export default Error404Page
