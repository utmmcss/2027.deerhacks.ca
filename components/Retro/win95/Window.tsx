import { type ReactNode,useId } from 'react'

type Props = {
  title: string
  icon?: ReactNode
  children: ReactNode
  id?: string
  className?: string
  bodyClassName?: string
  spec?: string
  titleAs?: 'h1' | 'h2' | 'h3' | 'p'
}

const Window = ({ title, icon, children, id, className = '', bodyClassName, spec, titleAs: Title = 'h2' }: Props) => {
  const titleId = useId()
  return (
    <section id={id} aria-labelledby={titleId} className={`win-window ${className}`}>
      {spec && (
        <span aria-hidden="true" className="retro-spec">
          {spec}
        </span>
      )}
      <div className="win-titlebar">
        {icon}
        <Title id={titleId} className="min-w-0 flex-1 truncate text-[15px] leading-none">
          {title}
        </Title>
        {['_', '□', '×'].map((g) => (
          <span key={g} aria-hidden="true" className="win-titlebar-btn text-[11px] font-bold leading-none">
            {g}
          </span>
        ))}
      </div>
      <div className={bodyClassName ?? 'p-3'}>{children}</div>
    </section>
  )
}

export default Window
