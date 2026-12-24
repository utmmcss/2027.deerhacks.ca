import Image from 'next/image'
import { Suspense, useState } from 'react'

import HelpIcon from '@mui/icons-material/Help'
import InfoIcon from '@mui/icons-material/Info'
import OutboundRoundedIcon from '@mui/icons-material/OutboundRounded'
import QrCodeIcon from '@mui/icons-material/QrCode'
import SettingsIcon from '@mui/icons-material/Settings'
import VerifiedIcon from '@mui/icons-material/Verified'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Grid from '@mui/material/Grid'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'

import ModalAccount from '@/components/Dashboard/ModalAccount'
import ModalQRCode from '@/components/Dashboard/ModalQRCode'
import ModalTips from '@/components/Dashboard/ModalTips'
import ArchetypeBadge from '@/components/Dashboard/TileUser/ArchetypeBadge'
import { Window } from '@/components/Retro/win95'
import { useToast } from '@/contexts/Toast'
import { useUserLogout } from '@/hooks/User/useUserLogout'
import { Planet } from '@/types/Application'
import { User, UserStatusDescription } from '@/types/User'

type Props = {
  user: User
  archetype?: Planet
}

const TileUser = (props: Props) => {
  const { user, archetype } = props

  const { setToast } = useToast()
  const { isLoading, mutate: userLogout } = useUserLogout()

  const [openAccountDetails, setOpenAccountDetails] = useState(!user.first_name || !user.last_name)
  const [openTips, setOpenTips] = useState(false)
  const [openQRCode, setOpenQRCode] = useState(false)
  const qrCodeEnabled = [
    'admin',
    'moderator',
    'guest',
    'volunteer',
    'accepted',
    'attended',
  ].includes(user.status)

  return (
    <>
      <Window title="My Account" bodyClassName="p-4 sm:p-6">
        <Grid container spacing={4} justifyContent="center">
          <Grid container item xs={12} md={4} lg={3} justifyContent="center" alignItems="center">
            <Box component="div">
              <Tooltip title={qrCodeEnabled ? 'Open QR Code' : ''}>
                <IconButton
                  disabled={!qrCodeEnabled}
                  onClick={() => setOpenQRCode(true)}
                  sx={{ p: '0.75rem', position: 'relative' }}
                >
                  <Image
                    src={user.avatar}
                    alt="User Avatar"
                    width={150}
                    height={150}
                    style={{
                      borderRadius: 3,
                      border: '3px solid #fff',
                      boxShadow: '0 0 0 1px #7f9db9',
                      background: '#fff',
                    }}
                    draggable={false}
                    priority
                  />
                  {qrCodeEnabled && (
                    <QrCodeIcon
                      fontSize="large"
                      sx={{
                        position: 'absolute',
                        bottom: '1.25rem',
                        right: '1.25rem',
                        background: '#fff',
                        color: '#000',
                      }}
                    />
                  )}
                </IconButton>
              </Tooltip>
            </Box>
          </Grid>
          <Grid
            container
            item
            xs={12}
            md={8}
            lg={9}
            rowGap={3}
            justifyContent="start"
            flexDirection="column"
          >
            <Box component="div" maxWidth="100%">
              <Typography
                variant="h1"
                textAlign={{ xs: 'center', md: 'left' }}
                lineHeight="1.25"
                mb="0.5rem !important"
                maxWidth="100%"
                noWrap
                sx={{ whiteSpace: 'normal' }}
              >
                {user.first_name && user.last_name
                  ? `${user.first_name} ${user.last_name}`
                  : 'Welcome to DH IV'}
              </Typography>
              <Typography noWrap textAlign={{ xs: 'center', md: 'left' }}>
                {user.email}
              </Typography>
              <Typography
                noWrap
                maxWidth="100%"
                display="flex"
                alignItems="center"
                justifyContent={{ xs: 'center', md: 'start' }}
                gap="0.25rem"
              >
                @{user.username}
                <Tooltip title="Discord Verified" placement="right" arrow>
                  <VerifiedIcon color="primary" fontSize="small" />
                </Tooltip>
              </Typography>
              {archetype && (
                <Box
                  component="div"
                  sx={{ mt: 0.5 }}
                  display="flex"
                  justifyContent={{ xs: 'center', md: 'start' }}
                >
                  <ArchetypeBadge archetype={archetype} />
                </Box>
              )}
            </Box>
            <Box
              component="div"
              display="flex"
              gap="0.5rem"
              alignItems="center"
              flexWrap="wrap"
              justifyContent={{ xs: 'center', md: 'start' }}
            >
              <Chip
                icon={<InfoIcon />}
                color={UserStatusDescription[user.status][0]}
                label={`Status: ${user.status.title()}`}
              />
              {(user.status === 'pending' || user.status === 'registering') && (
                <Button
                  {...(user.status === 'pending' && {
                    color: !user.first_name || !user.last_name ? 'error' : 'warning',
                  })}
                  startIcon={<SettingsIcon />}
                  onClick={() => setOpenAccountDetails(true)}
                >
                  {`Account ${!user.first_name || !user.last_name ? '*' : ''}`}
                </Button>
              )}
              <Button
                startIcon={<OutboundRoundedIcon />}
                disabled={isLoading}
                onClick={() =>
                  userLogout(null, {
                    onError: () =>
                      setToast({
                        type: 'error',
                        message: 'Something went wrong, try again later.',
                      }),
                  })
                }
              >
                Sign Out
              </Button>
              <Tooltip title="Help" placement="right" arrow>
                <IconButton
                  size="small"
                  onClick={() => setOpenTips(true)}
                  aria-label="Help"
                  sx={{ p: '4px' }}
                >
                  <HelpIcon color="primary" />
                </IconButton>
              </Tooltip>
            </Box>
          </Grid>
        </Grid>
      </Window>
      <Suspense>
        <ModalQRCode
          status={user.status}
          qrCode={user.qr_code}
          open={openQRCode}
          setOpen={setOpenQRCode}
        />
      </Suspense>
      <Suspense>
        <ModalAccount user={user} open={openAccountDetails} setOpen={setOpenAccountDetails} />
      </Suspense>
      <Suspense>
        <ModalTips status={user.status} open={openTips} setOpen={setOpenTips} />
      </Suspense>
    </>
  )
}

export default TileUser
