import ComingSoon from '@/components/Retro/ComingSoon'
import RetroHome from '@/components/Retro/RetroHome'
import { useFeatureToggle } from '@/contexts/FeatureToggle'

const Index = () => {
  const { toggles } = useFeatureToggle()

  return toggles.fullHome ? <RetroHome /> : <ComingSoon />
}

export default Index
