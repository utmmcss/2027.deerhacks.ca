import DesktopScreen from '@/components/Retro/DesktopScreen'
import MessageBox from '@/components/Retro/MessageBox'

const OfflinePage = () => (
  <DesktopScreen title="Offline">
    <MessageBox
      title="Network connection"
      kind="warning"
      heading="You're offline"
      actions={[{ label: 'Try Again', onClick: () => window.location.reload() }]}
    >
      <p className="m-0">You&apos;re offline, check your connection.</p>
    </MessageBox>
  </DesktopScreen>
)

export default OfflinePage
