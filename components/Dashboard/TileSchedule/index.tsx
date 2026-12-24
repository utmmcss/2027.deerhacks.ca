import GrainIcon from '@mui/icons-material/Grain'
import SettingsIcon from '@mui/icons-material/Settings'
import VisibilityIcon from '@mui/icons-material/Visibility'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Collapse from '@mui/material/Collapse'
import Typography from '@mui/material/Typography'

import TileWindow from '@/components/Dashboard/TileWindow'
import { useEventList } from '@/hooks/Event/useEventList'
import { useSettings } from '@/hooks/Settings/useSettings'
import { UserStatus } from '@/types/User'

type Props = {
  status: UserStatus
}

const TileSchedule = (props: Props) => {
  const { status } = props

  const isAdmin = status === 'admin'
  const { data: settingsData, isLoading: settingsLoading } = useSettings({ enabled: true })
  const scheduleVisible =
    settingsData?.settings.find((s) => s.key === 'schedule_visible')?.value === 'true'
  const shouldFetchEvents = isAdmin || scheduleVisible

  const { data, isLoading, isError } = useEventList({ enabled: shouldFetchEvents })

  const hasEvents = !isLoading && (data?.data?.length ?? 0) > 0 && scheduleVisible
  const now = new Date()
  const oneWeekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)

  const upcomingEvents = data?.data?.filter((event) => {
    const eventDate = new Date(event.attributes.startTime)
    const nowPlusFiveMinutes = new Date(now.getTime() + 5 * 60 * 1000)
    return nowPlusFiveMinutes <= eventDate
  })

  // Admin view - always show, link to management page
  if (isAdmin) {
    return (
      <TileWindow
        title="Manage Schedule"
        icon={<SettingsIcon color="info" fontSize="inherit" />}
        href="/dashboard/schedule"
      >
        <Box component="div" display="flex" alignItems="center" gap={1}>
          {settingsLoading ? (
            <Chip label="Loading visibility..." size="small" />
          ) : !scheduleVisible ? (
            <Chip
              icon={<VisibilityOffIcon />}
              label="Hidden from users"
              color="warning"
              size="small"
            />
          ) : (
            <Chip icon={<VisibilityIcon />} label="Visible to users" color="success" size="small" />
          )}
          <Typography variant="body2" color="text.secondary">
            • {data?.data?.length ?? 0} events
          </Typography>
        </Box>
      </TileWindow>
    )
  }

  // Non-admin: hidden schedule
  if (!scheduleVisible || isError || (!hasEvents && !isLoading)) {
    return (
      <TileWindow title="Schedule" icon={<GrainIcon color="info" fontSize="inherit" />} disabled>
        <Typography variant="body2">Coming Soon</Typography>
      </TileWindow>
    )
  }

  // Non-admin: visible schedule with events
  return (
    <TileWindow
      title="Schedule"
      icon={<GrainIcon color="info" fontSize="inherit" />}
      href="/?open=schedule"
      disabled={!hasEvents}
    >
      <>
        <Collapse in={!isLoading && upcomingEvents?.length !== 0} timeout={500}>
          <Box component="div" display="flex" flexDirection="column" gap="1rem">
            <Typography variant="subtitle1">Up Next:</Typography>
            <Box component="div" display="flex" flexDirection="column" gap="0.5rem">
              {upcomingEvents?.slice(0, 3).map((event) => {
                const eventDate = new Date(event?.attributes?.startTime)

                const configs: Intl.DateTimeFormatOptions =
                  eventDate > oneWeekFromNow
                    ? {
                        timeZone: 'America/Toronto',
                        month: 'short',
                        day: 'numeric',
                        hour: 'numeric',
                        minute: 'numeric',
                      }
                    : {
                        timeZone: 'America/Toronto',
                        weekday: 'short',
                        hour: 'numeric',
                        minute: 'numeric',
                      }

                return (
                  <Chip
                    key={event?.id}
                    color={event?.attributes?.important ? 'primary' : 'default'}
                    label={`${eventDate.toLocaleString('en', configs)} / ${
                      event?.attributes?.title
                    } / ${event?.attributes?.location}`}
                    sx={{ width: 'fit-content', maxWidth: '100%' }}
                  />
                )
              })}
            </Box>
          </Box>
        </Collapse>
        {!isLoading && upcomingEvents?.length === 0 && (
          <Typography variant="body2">Explore DeerHacks events, workshops & more</Typography>
        )}
        {isLoading && <CircularProgress size="1.5rem" />}
      </>
    </TileWindow>
  )
}

export default TileSchedule
