import { useEffect, useRef, useState } from 'react'

import Container from '@mui/material/Container'
import Fade from '@mui/material/Fade'
import Typography from '@mui/material/Typography'

import AnimatedLogo from '@/components/Shared/AnimatedLogo'
import BackButton from '@/components/Shared/BackButton'

type Props = {
  show: boolean
  showTips?: boolean
  showLoadingText?: boolean
  pulse?: boolean
  text?: string
  buttonText?: string
  buttonLink?: string
  onAnimationEnd?: () => void
}

const tips = [
  "Looks like it's your first time here, welcome to DeerHacks!",
  'Follow our socials @deerhacks for announcements and updates',
  'Download our progressive web app for the best experience on mobile',
  'There are over 60 different species of deer worldwide',
  'Deers can jump up to 10ft high',
  'Deers have a 310 degree vision',
  'Our homepage features the Maanjiwe Nendamowinan building',
]

// 'Our website is open source! Check it out on GitHub at @utmmcss',
// 'Open a ticket in our Discord server for the fastest support',

const FullPageLoader = (props: Props) => {
  const {
    show,
    showTips = false,
    showLoadingText = false,
    pulse,
    text,
    buttonText,
    buttonLink,
    onAnimationEnd,
  } = props

  const [randomTip, setRandomTip] = useState('')
  const initialized = useRef(false)

  const setRandomTipOnce = () => {
    if (initialized.current) return
    const visited = localStorage.getItem('deerhacks-2024-visited')
    setRandomTip(tips[visited === null ? 0 : Math.floor(Math.random() * (tips.length - 1)) + 1])
    initialized.current = true
    localStorage.setItem('deerhacks-2024-visited', 'true')
  }

  useEffect(() => {
    // Workaround since React StrictMode runs twice in development
    // and window / localStorage is not available in SSR
    if (initialized.current) return
    setRandomTipOnce()
  }, [])

  return (
    <Fade in={show} appear={false} unmountOnExit>
      <Container
        maxWidth={false}
        className="dh-loader"
        sx={{
          height: 'var(--screen-h)',
          position: 'fixed',
          flexDirection: 'column',
          gap: '2rem',
          textAlign: 'center',
          top: 0,
          zIndex: 10000,
        }}
      >
        <div className="boot-grain" />
        <AnimatedLogo onAnimationEnd={onAnimationEnd} pulse={pulse} />
        <p className="boot-title">DEERHACKS</p>
        {showLoadingText && (
          <Fade in timeout={2000}>
            <p className="boot-text">LOADING…</p>
          </Fade>
        )}
        {(text || showTips) && (
          <Fade in timeout={2250}>
            <Typography maxWidth="20rem">{text ?? randomTip}</Typography>
          </Fade>
        )}
        {buttonText && buttonLink && (
          <Fade in timeout={2500}>
            <div>
              <BackButton href={buttonLink} />
            </div>
          </Fade>
        )}
      </Container>
    </Fade>
  )
}

export default FullPageLoader
