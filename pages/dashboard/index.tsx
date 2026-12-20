import Head from 'next/head'
import NextLink from 'next/link'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Fade from '@mui/material/Fade'
import Grid from '@mui/material/Grid'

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
import FullPageSpinner from '@/components/Shared/FullPageSpinner'
import Navbar from '@/components/Shared/Navbar'
import Starfield from '@/components/Shared/Starfield'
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

  return (
    <>
      <Head>
        <title>Dashboard | DeerHacks</title>
      </Head>
      {loading || !authenticated || !user ? (
        <FullPageSpinner />
      ) : (
        <Fade in timeout={1000}>
          <Box component="main" sx={{ position: 'relative', minHeight: 'var(--screen-h)' }}>
            <Starfield />
            <Container
              maxWidth="xl"
              sx={{
                minHeight: 'var(--screen-h)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'stretch',
                gap: '1rem',
                py: '2rem',
                position: 'relative',
                zIndex: 1,
              }}
            >
              <Navbar />
              <Box component="div" display="flex" flexDirection="column" gap="1rem" width="100%">
                {toggles.applicationsPaused && (
                  <Alert
                    severity="warning"
                    sx={{
                      width: '100%',
                      boxShadow: 'inset 0 0 5px 100px rgb(0 0 0 / 30%)',
                      backdropFilter: 'blur(10px)',
                    }}
                  >
                    Applications are temporarily paused while we review things. Please check back
                    in a few moments.
                  </Alert>
                )}
                <TileUser user={user} archetype={archetype} />
                {alertMessage && showAlert && (
                  <Alert
                    severity="info"
                    sx={{
                      width: '100%',
                      my: '1rem',
                      boxShadow: 'inset 0 0 5px 100px rgb(0 0 0 / 30%)',
                      backdropFilter: 'blur(10px)',
                    }}
                  >
                    {alertMessage}
                  </Alert>
                )}
                {(showMentorForm || showVolunteerForm) &&
                  !['guest', 'volunteer', 'attended'].includes(user.status) && (
                    <Grid container spacing={2} py={4}>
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
                          <TileMentorForm
                            href={mentorForm}
                            disabled={['pending'].includes(user.status)}
                          />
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
                      <Grid item xs={12} md="auto">
                        <Button
                          component={NextLink}
                          href="/dashboard/workshop-qr"
                          variant="outlined"
                          fullWidth
                          sx={{ height: '100%', minHeight: 56 }}
                        >
                          Workshop QR Display
                        </Button>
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
                      user.status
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
            </Container>
          </Box>
        </Fade>
      )}
    </>
  )
}

export default Dashboard
