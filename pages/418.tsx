import DesktopScreen from '@/components/Retro/DesktopScreen'
import MessageBox from '@/components/Retro/MessageBox'

const Error418Page = () => (
  <DesktopScreen title="418">
    <MessageBox
      title="Error 418"
      kind="info"
      heading="I'm a teapot"
      actions={[{ label: 'Go Home', href: '/' }]}
    >
      <p className="m-0">We&apos;re still brewing up the page you&apos;re looking for.</p>
    </MessageBox>
  </DesktopScreen>
)

export default Error418Page
