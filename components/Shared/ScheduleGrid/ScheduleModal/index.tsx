import AccessTimeTwoToneIcon from '@mui/icons-material/AccessTimeTwoTone'
import PersonOutlineTwoToneIcon from '@mui/icons-material/PersonOutlineTwoTone'
import PlaceTwoToneIcon from '@mui/icons-material/PlaceTwoTone'
import Chip from '@mui/material/Chip'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'

import Modal from '@/components/Dashboard/Modal'
import ScheduleIcon from '@/components/Shared/ScheduleGrid/ScheduleIcon'
import WavyDivider from '@/components/Shared/WavyDivider'
import { Event, EventHosts } from '@/types/Event'

type Props = {
  open: boolean
  onClose: () => void
  event: Event
}

const ScheduleModal = (props: Props) => {
  const { open, onClose, event } = props

  const hostNames: { [key in EventHosts]: string } = {
    deerhacks: 'DeerHacks',
    mcss: 'MCSS',
    utmRobotics: 'UTM Robotics',
    esports: 'Esports',
    gdsc: 'GDSC',
    cssc: 'CSSC',
    utmsam: 'UTMSAM',
    guidewire: 'Guidewire',
    inworldAi: 'Inworld AI',
    uber: 'Uber',
    amd: 'AMD',
    mlh: 'MLH',
    thirstea: 'ThirsTEA',
  }

  // get actual event duration for events that run past midnight
  const startTime = event.attributes.actualEventTimes
    ? event.attributes.actualEventTimes.startTime
    : event.attributes.startTime
  const endTime = event.attributes.actualEventTimes
    ? event.attributes.actualEventTimes.endTime
    : event.attributes.endTime

  return (
    <Modal
      open={open}
      title={
        <Grid display="flex" alignItems="center" columnGap="0.5rem" paddingRight="40px">
          <ScheduleIcon event={event} />
          <Chip
            label={hostNames[event.attributes.host] ?? event.attributes.host}
            sx={{
              fontWeight: 400,
              color: '#000',
              borderRadius: 0,
              backgroundColor: '#C0C0C0',
            }}
          />
          <Chip
            label={event.attributes.type.capitalize()}
            sx={{
              fontWeight: 400,
              color: '#000',
              borderRadius: 0,
              backgroundColor: '#C0C0C0',
            }}
          />
        </Grid>
      }
      onClose={onClose}
      iconButtonSX={{ color: '#fff', top: 4, right: 6 }}
      PaperProps={{
        sx: {
          m: '1rem',
          maxHeight: 'calc(100% - 2rem)',
          width: 'calc(100% - 2rem)',
          borderRadius: 0,
          backgroundColor: '#C0C0C0',
          padding: '3px',
          boxShadow:
            'inset -1px -1px #000, inset 1px 1px #dfdfdf, inset -2px -2px #808080, inset 2px 2px #fff',
          // Win95 window: navy gradient title bar over a grey body.
          '& .MuiDialogTitle-root': {
            background: 'linear-gradient(to right, #000080, #1084D0)',
            color: '#fff',
            padding: '4px 48px 4px 8px',
          },
          '& .MuiDialogContent-root': { color: '#000' },
        },
      }}
    >
      <Grid display="flex" flexDirection="column" rowGap="1rem">
        <Typography variant="h2">{event.attributes.title}</Typography>
        <Grid display="flex" flexDirection="column" gap={1}>
          <Typography display="flex" alignItems="center" columnGap="0.5rem" flexGrow={1}>
            <AccessTimeTwoToneIcon color="secondary" />
            {startTime.toLocaleTimeString('en-US', {
              hour: 'numeric',
              minute: 'numeric',
            })}
            {endTime &&
              !isNaN(endTime.getTime()) &&
              ' - ' +
                endTime.toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: 'numeric',
                })}
          </Typography>
          {event.attributes.location && (
            <Typography display="flex" alignItems="center" columnGap="0.5rem" flexGrow={1}>
              <PlaceTwoToneIcon color="secondary" />
              {event.attributes.location}
            </Typography>
          )}
          {event.attributes.presenter && (
            <Typography display="flex" alignItems="center" columnGap="0.5rem" flexGrow={1}>
              <PersonOutlineTwoToneIcon color="secondary" />
              {event.attributes.presenter}
            </Typography>
          )}
        </Grid>
        <WavyDivider />
        <Typography whiteSpace="pre-line" sx={{ color: "#000" }}>{event.attributes.description}</Typography>
      </Grid>
    </Modal>
  )
}

export default ScheduleModal
