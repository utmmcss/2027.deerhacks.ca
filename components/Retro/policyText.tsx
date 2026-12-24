import { ReactNode } from 'react'

// Building blocks shared by the Code of Conduct and the Privacy Policy popups.

export const Section = ({
  id,
  title,
  icon: Icon,
  children,
}: {
  id: string
  title: string
  icon?: React.ComponentType<{ className?: string }>
  children: ReactNode
}) => (
  <section aria-labelledby={id}>
    <h3 id={id} className="m-0 flex items-center gap-2 border-b border-[#aca899] pb-1 text-lg">
      {Icon && <Icon className="h-4 w-4 shrink-0" />}
      {title}
    </h3>
    {children}
  </section>
)

export const SubHeading = ({ id, children }: { id: string; children: ReactNode }) => (
  <h3 id={id} className="scroll-mt-24">
    <a
      href={`#${id}`}
      className="text-xl font-display font-semibold text-foreground hover:text-primary transition-colors no-underline"
    >
      {children}
    </a>
  </h3>
)

export const LinkText = ({
  href,
  children,
  external = false,
}: {
  href: string
  children: ReactNode
  external?: boolean
}) => {
  const className =
    'text-primary hover:text-foreground transition-colors underline underline-offset-2'

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        {children}
      </a>
    )
  }

  return (
    <a href={href} className={className}>
      {children}
    </a>
  )
}

export const BulletList = ({ children }: { children: ReactNode }) => (
  <ul className="space-y-2 text-muted-foreground">{children}</ul>
)

export const BulletItem = ({ children }: { children: ReactNode }) => (
  <li className="flex gap-3">
    <span className="text-primary mt-2">•</span>
    <span>{children}</span>
  </li>
)
