import { useRouter } from 'next/router'
import { ReactNode } from 'react'

import { Window } from '@/components/Retro/win95'

type Props = {
  title: string
  children: ReactNode
  bodyClassName?: string
}

/** The one large window of a page inside the dashboard. Its × goes back to the dashboard. */
const PageWindow = ({ title, children, bodyClassName }: Props) => {
  const router = useRouter()

  return (
    <Window
      title={title}
      titleAs="h1"
      buttons={['×']}
      onClose={() => router.push('/dashboard')}
      bodyClassName={bodyClassName}
    >
      {children}
    </Window>
  )
}

export default PageWindow
