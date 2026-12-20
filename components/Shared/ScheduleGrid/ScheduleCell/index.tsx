import Button from '@mui/material/Button'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'

import ScheduleIcon from '@/components/Shared/ScheduleGrid/ScheduleIcon'
import theme from '@/styles/theme'
import { Event } from '@/types/Event'

type Props = {
  event: Event
  onClick: () => void
  gridRow: string
  gridColumn: string
}

const ScheduleCell = (props: Props) => {
  const { event, onClick, gridRow, gridColumn } = props

  const tablet = useMediaQuery(theme.breakpoints.up('sm'))
  const desktop = useMediaQuery(theme.breakpoints.up('md'))

  // event is notification (short) if we set actual event time without end time
  const shortEvent = event.attributes.actualEventTimes && !event.attributes.actualEventTimes.endTime

  const important = event.attributes.important

  return (
    <Tooltip title={event.attributes.title}>
      <Button
        onClick={onClick}
        sx={{
          width: 'calc(100% - 4px)',
          height: 'calc(100% - 4px)',
          margin: '2px',
          padding: '0 0.5rem',
          borderRadius: 0,
          border: 0,
          gridRow,
          gridColumn,
          // Win95 raised tile; important events are navy with white text.
          backgroundColor: important ? '#000080' : '#C0C0C0',
          color: important ? '#fff' : '#000',
          boxShadow: important
            ? 'inset -1px -1px #000, inset 1px 1px #1084D0, inset -2px -2px #00004a'
            : 'inset -1px -1px #000, inset 1px 1px #fff, inset -2px -2px #808080, inset 2px 2px #dfdfdf',
          '&:hover': { backgroundColor: important ? '#0000A0' : '#d4d0c8' },
          '&:active': {
            boxShadow: 'inset 1px 1px #000, inset -1px -1px #fff, inset 2px 2px #808080',
          },
          '&:focus-visible': { outline: '1px dotted currentColor', outlineOffset: '-4px' },
        }}
      >
        {desktop && <ScheduleIcon event={event} />}
        <Typography
          color="inherit"
          sx={{
            width: 0,
            flex: 1,
            textOverflow: 'ellipsis',
            overflowX: 'hidden',
            textAlign: 'left',
            display: 'inline-block',
            lineHeight: 'normal',
            letterSpacing: 'normal',
            fontSize: desktop ? 'small' : tablet ? 'x-small' : 'xx-small',
            maxHeight: '100%',
            ...(shortEvent && {
              fontSize: 'x-small',
              overflowX: 'clip',
              whiteSpace: 'nowrap',
            }),
          }}
          variant="button"
        >
          {event.attributes.title}
        </Typography>
      </Button>
    </Tooltip>
  )
}

export default ScheduleCell
