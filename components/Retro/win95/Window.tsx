import { type ReactNode, useId } from 'react'

// Title bar symbols on a 5x5 grid.
const GLYPHS: Record<string, string[]> = {
  _: ['', '', '', '', '####'],
  '□': ['#####', '#####', '#   #', '#   #', '#####'],
  '×': ['#   #', ' # # ', '  #  ', ' # # ', '#   #'],
}

const Glyph = ({ name }: { name: string }) =>
  GLYPHS[name] ? (
    <svg
      aria-hidden="true"
      viewBox="0 0 5 5"
      width={10}
      height={10}
      fill="currentColor"
      shapeRendering="crispEdges"
    >
      <path
        d={GLYPHS[name]
          .flatMap((row, y) => row.split('').map((c, x) => (c === '#' ? `M${x} ${y}h1v1h-1z` : '')))
          .join('')}
      />
    </svg>
  ) : (
    <>{name}</>
  )

type Props = {
  title: string
  icon?: ReactNode
  children: ReactNode
  id?: string
  className?: string
  bodyClassName?: string
  spec?: string
  titleAs?: 'h1' | 'h2' | 'h3' | 'p'
  buttons?: string[]
  /** Makes the last title bar button (×) a real Close button. */
  onClose?: () => void
  /** Makes `_` a real Minimize button. */
  onMinimize?: () => void
  /** Set on windows that can be dragged by their title bar. */
  onTitlePointerDown?: React.PointerEventHandler<HTMLDivElement>
  onPointerDownCapture?: React.PointerEventHandler<HTMLElement>
  style?: React.CSSProperties
}

const Window = ({
  title,
  icon,
  children,
  id,
  className = '',
  bodyClassName,
  spec,
  titleAs: Title = 'h2',
  buttons = ['_', '□', '×'],
  onClose,
  onMinimize,
  onTitlePointerDown,
  onPointerDownCapture,
  style,
}: Props) => {
  const titleId = useId()
  return (
    <section
      id={id}
      aria-labelledby={titleId}
      className={`win-window ${className}`}
      style={style}
      onPointerDownCapture={onPointerDownCapture}
    >
      {spec && (
        <span aria-hidden="true" className="retro-spec">
          {spec}
        </span>
      )}
      <div
        className={`win-titlebar ${onTitlePointerDown ? 'cursor-move touch-none select-none' : ''}`}
        onPointerDown={onTitlePointerDown}
      >
        {icon}
        <Title id={titleId} className="min-w-0 flex-1 truncate leading-none">
          {title}
        </Title>
        {(onClose ? buttons.slice(0, -1) : buttons).map((g) =>
          g === '_' && onMinimize ? (
            <button
              key={g}
              type="button"
              aria-label="Minimize"
              onClick={onMinimize}
              className="win-titlebar-btn cursor-pointer hover:brightness-110"
            >
              <Glyph name={g} />
            </button>
          ) : (
            <span key={g} aria-hidden="true" className="win-titlebar-btn">
              <Glyph name={g} />
            </span>
          ),
        )}
        {onClose && (
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="win-titlebar-btn cursor-pointer hover:brightness-110"
          >
            <Glyph name="×" />
          </button>
        )}
      </div>
      <div className={bodyClassName ?? 'p-3'}>{children}</div>
    </section>
  )
}

export default Window
