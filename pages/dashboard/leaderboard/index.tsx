import Head from 'next/head'

import Alert from '@mui/material/Alert'
import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Grid from '@mui/material/Grid'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'

import FullPageSpinner from '@/components/Shared/FullPageSpinner'
import Navbar from '@/components/Shared/Navbar'
import Starfield from '@/components/Shared/Starfield'
import { useAuth } from '@/contexts/Auth'
import { useFeatureToggle } from '@/contexts/FeatureToggle'
import { useLeaderboard } from '@/hooks/Leaderboard/useLeaderboard'
import { useLeaderboardRecent } from '@/hooks/Leaderboard/useLeaderboardRecent'
import Error401Page from '@/pages/401'
import Error404Page from '@/pages/404'

const glass = {
  p: '1.5rem',
  borderRadius: '1.5rem',
  backgroundColor: 'rgba(12, 14, 20, 0.35)',
  border: '1px solid rgba(255, 255, 255, 0.08)',
  backdropFilter: 'blur(18px)',
  WebkitBackdropFilter: 'blur(18px)',
}

const timeAgo = (iso: string) => {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)}m ago`
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`
  return `${Math.floor(s / 86400)}d ago`
}

const UserAvatar = ({ username, src }: { username: string; src: string }) => (
  <Avatar src={src || undefined} alt={username} sx={{ width: 36, height: 36 }}>
    {username.charAt(0).toUpperCase()}
  </Avatar>
)

const LeaderboardPage = () => {
  const { toggles } = useFeatureToggle()
  const { loading, authenticated } = useAuth()

  const board = useLeaderboard({ enabled: authenticated })
  const feed = useLeaderboardRecent({ enabled: authenticated })

  if (!toggles.dashboard) return <Error404Page />
  if (!loading && !authenticated) return <Error401Page />
  if (loading) return <FullPageSpinner />

  const resp = board.data
  const top = resp?.top
  const me = resp?.me
  const recent = feed.data?.recent

  let body
  // Keep showing the last good board if a later poll fails
  if (board.isError && !resp) {
    body = (
      <Paper sx={{ ...glass, textAlign: 'center' }}>
        <Typography>Leaderboard isn&apos;t ready yet. It will retry in a few seconds.</Typography>
      </Paper>
    )
  } else if (!resp) {
    body = <FullPageSpinner />
  } else if (!resp.visible && !top) {
    body = (
      <Paper sx={{ ...glass, textAlign: 'center' }}>
        <Typography variant="h5">Leaderboard opens soon</Typography>
      </Paper>
    )
  } else {
    body = (
      <>
        {!resp.visible && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            Hidden from hackers
          </Alert>
        )}
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            {me && (
              <Paper sx={{ ...glass, mb: 2 }}>
                <Typography variant="overline" color="text.secondary">
                  Your rank
                </Typography>
                <Typography variant="h4" fontWeight="bold" color="primary.main">
                  {me.rank ? `#${me.rank}` : 'Unranked — earn points to join'}
                </Typography>
                <Typography color="text.secondary">
                  {me.points} pts · {me.connections} connections
                </Typography>
              </Paper>
            )}
            <Paper sx={glass}>
              <Typography variant="h6" mb={1}>
                Top 20
              </Typography>
              {top?.length ? (
                top.map((e) => (
                  <Box
                    key={e.rank}
                    component="div"
                    sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 0.75 }}
                  >
                    <Typography sx={{ width: '2.5rem' }} fontWeight="bold">
                      #{e.rank}
                    </Typography>
                    <UserAvatar username={e.username} src={e.avatar_url} />
                    <Typography sx={{ flex: 1 }} noWrap>
                      {e.username}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {e.connections} conn
                    </Typography>
                    <Typography fontWeight="bold" sx={{ minWidth: '4.5rem', textAlign: 'right' }}>
                      {e.points} pts
                    </Typography>
                  </Box>
                ))
              ) : (
                <Typography color="text.secondary">No one has scored yet.</Typography>
              )}
            </Paper>
          </Grid>
          <Grid item xs={12} md={4}>
            <Paper sx={glass}>
              <Typography variant="h6" mb={1}>
                Recent claims
              </Typography>
              {recent?.length ? (
                recent.map((r, i) => (
                  <Box
                    key={i}
                    component="div"
                    sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 0.75 }}
                  >
                    <UserAvatar username={r.username} src={r.avatar_url} />
                    <Box component="div" sx={{ flex: 1, minWidth: 0 }}>
                      <Typography noWrap>
                        {r.username}{' '}
                        <Typography component="span" color="primary.main" fontWeight="bold">
                          +{r.points}
                        </Typography>
                      </Typography>
                      <Typography variant="caption" color="text.secondary" noWrap display="block">
                        {r.event_title} · {timeAgo(r.at)}
                      </Typography>
                    </Box>
                  </Box>
                ))
              ) : (
                <Typography color="text.secondary">No claims yet.</Typography>
              )}
            </Paper>
          </Grid>
        </Grid>
      </>
    )
  }

  return (
    <>
      <Head>
        <title>Leaderboard | DeerHacks</title>
      </Head>
      <Box component="main" sx={{ position: 'relative', minHeight: 'var(--screen-h)' }}>
        <Starfield />
        <Container
          maxWidth="xl"
          sx={{
            minHeight: 'var(--screen-h)',
            flexDirection: 'column',
            py: '2rem',
            position: 'relative',
            zIndex: 1,
          }}
        >
          <Navbar />
          <Typography variant="h4" sx={{ my: 3 }}>
            Leaderboard
          </Typography>
          {body}
        </Container>
      </Box>
    </>
  )
}

export default LeaderboardPage
