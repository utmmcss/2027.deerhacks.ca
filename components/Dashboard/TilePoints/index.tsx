import NextLink from 'next/link'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'

import TileWindow from '@/components/Dashboard/TileWindow'
import { useUserPoints } from '@/hooks/Workshop/useUserPoints'

const TilePoints = () => {
  const { data, isLoading } = useUserPoints({ enabled: true })

  return (
    <TileWindow title="Workshop Points">
      {isLoading ? (
        <>
          <Skeleton variant="text" width={120} height={60} />
          <Skeleton variant="text" width={180} />
        </>
      ) : (
        <>
          <Typography variant="h3" color="primary.main">
            {data?.total_points ?? 0} pts
          </Typography>
          {data?.redemptions && data.redemptions.length > 0 && (
            <Box component="div" sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              {data.redemptions.slice(0, 3).map((r, i) => (
                <Typography key={i} variant="body2" color="text.secondary">
                  +{r.points_awarded} — {r.event_title}
                </Typography>
              ))}
              {data.redemptions.length > 3 && (
                <Typography variant="body2" color="text.secondary">
                  +{data.redemptions.length - 3} more
                </Typography>
              )}
            </Box>
          )}
          {(!data?.redemptions || data.redemptions.length === 0) && (
            <Typography variant="body2" color="text.secondary" mt={0.5}>
              Scan workshop QR codes to earn points!
            </Typography>
          )}
        </>
      )}
      <Button
        variant="outlined"
        size="small"
        component={NextLink}
        href="/dashboard/leaderboard"
        sx={{ mt: 2 }}
      >
        View leaderboard
      </Button>
    </TileWindow>
  )
}

export default TilePoints
