import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'

import DashboardLayout from '@/components/Dashboard/DashboardLayout'
import TileChecklist from '@/components/Dashboard/TileChecklist'
import TileDevpost from '@/components/Dashboard/TileDevpost'
import TileHackerPack from '@/components/Dashboard/TileHackerPack'
import TileInstagram from '@/components/Dashboard/TileInstagram'
import TileLinkedIn from '@/components/Dashboard/TileLinkedIn'
import TileMentorForm from '@/components/Dashboard/TileMentorForm'
import TilePoints from '@/components/Dashboard/TilePoints'
import TileRegistration from '@/components/Dashboard/TileRegistration'
import TileScanner from '@/components/Dashboard/TileScanner'
import TileSchedule from '@/components/Dashboard/TileSchedule'
import TileStatus from '@/components/Dashboard/TileStatus'
import TileUser from '@/components/Dashboard/TileUser'
import TileUsersTable from '@/components/Dashboard/TileUsersTable'
import TileVolunteerForm from '@/components/Dashboard/TileVolunteerForm'
import TileWorkshopQR from '@/components/Dashboard/TileWorkshopQR'
import { useAuth } from '@/contexts/Auth'
import { useFeatureToggle } from '@/contexts/FeatureToggle'
import { useApplicationGet } from '@/hooks/Application/userApplicationGet'
import Error401Page from '@/pages/401'
import Error404Page from '@/pages/404'

const Dashboard = () => {
  const { toggles } = useFeatureToggle()
  const { user, loading, authenticated } = useAuth()

  // Fetch application data to get archetype (only for completed applications)
  const shouldFetchArchetype =
    authenticated &&
    user?.status &&
    !['pending', 'registering', 'admin', 'moderator', 'volunteer', 'guest'].includes(user.status)

  const { data: applicationData } = useApplicationGet({
    enabled: !!shouldFetchArchetype,
  })

  const archetype = applicationData?.application?.archetype || undefined

  const volunteerForm = process.env.NEXT_PUBLIC_TOGGLE_VOLUNTEER_FORM
  const showVolunteerForm = !!volunteerForm && toggles.signupVolunteer

  const mentorForm = process.env.NEXT_PUBLIC_TOGGLE_MENTOR_FORM
  const showMentorForm = !!mentorForm && toggles.signupMentor

  const alertMessage = process.env.NEXT_PUBLIC_DASHBOARD_ALERT_MESSAGE
  const showAlert = !['pending', 'registering', 'applied', 'rejected'].includes(user?.status ?? '')

  if (!toggles.dashboard) return <Error404Page />
  if (!loading && !authenticated) return <Error401Page />

  if (loading || !user) return <DashboardLayout title="Dashboard" loading />

  return (
    <DashboardLayout title="Dashboard">
      <Box component="div" display="flex" flexDirection="column" gap="1rem" width="100%">
        {toggles.applicationsPaused && (
          <Alert severity="warning">
            Applications are temporarily paused while we review things. Please check back in a few
            moments.
          </Alert>
        )}
        <TileUser user={user} archetype={archetype} />
        {alertMessage && showAlert && <Alert severity="info">{alertMessage}</Alert>}
        {(showMentorForm || showVolunteerForm) &&
          !['guest', 'volunteer', 'attended'].includes(user.status) && (
            <Grid container spacing={2}>
              {showVolunteerForm && (
                <Grid item xs={12} md>
                  <TileVolunteerForm
                    href={volunteerForm}
                    disabled={['pending'].includes(user.status)}
                  />
                </Grid>
              )}
              {showMentorForm && (
                <Grid item xs={12} md>
                  <TileMentorForm href={mentorForm} disabled={['pending'].includes(user.status)} />
                </Grid>
              )}
            </Grid>
          )}
        {['admin', 'moderator', 'volunteer'].includes(user.status) && (
          <Grid container spacing={2}>
            <Grid item xs={12} md>
              <TileScanner />
            </Grid>
            {user.status !== 'volunteer' && (
              <Grid item xs={12} md>
                <TileUsersTable />
              </Grid>
            )}
            {['admin', 'moderator'].includes(user.status) && (
              <Grid item xs={12} md>
                <TileWorkshopQR />
              </Grid>
            )}
          </Grid>
        )}
        <Grid container spacing={2}>
          <Grid item xs={12} md={7} lg={8} order={{ xs: 2, md: 1 }}>
            {['pending', 'registering'].includes(user.status) ? (
              <TileRegistration status={user.status} />
            ) : (
              <TileHackerPack status={user.status} />
            )}
          </Grid>
          <Grid container item xs={12} md={5} lg={4} spacing={2} order={{ xs: 1, md: 2 }}>
            <Grid item xs={12}>
              <TileStatus status={user.status} />
            </Grid>
            {['accepted', 'attended', 'admin', 'moderator', 'volunteer', 'guest'].includes(
              user.status,
            ) && (
              <Grid item xs={12}>
                <TilePoints />
              </Grid>
            )}
            <Grid item xs={6}>
              <TileChecklist />
            </Grid>
            <Grid item xs={6}>
              <TileDevpost />
            </Grid>
          </Grid>
        </Grid>
        <Grid container spacing={2}>
          <Grid item xs={12} md={12} order={{ xs: 1, md: 2 }}>
            <TileSchedule status={user.status} />
          </Grid>
        </Grid>
        <Grid container spacing={2}>
          <Grid container item xs={12} md={5} lg={4} spacing={2} order={{ xs: 2, md: 1 }}>
            <Grid item xs={6}>
              <TileInstagram />
            </Grid>
            <Grid item xs={6}>
              <TileLinkedIn />
            </Grid>
          </Grid>
          <Grid item xs={12} md={7} lg={8} order={{ xs: 1, md: 2 }}>
            {['pending', 'registering'].includes(user.status) ? (
              <TileHackerPack status={user.status} />
            ) : (
              <TileRegistration status={user.status} />
            )}
          </Grid>
        </Grid>
      </Box>
    </DashboardLayout>
  )
}

export default Dashboard
