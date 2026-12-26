import About from './home/About'
import Faq from './home/Faq'
import Hero from './home/Hero'
import ScheduleTape from './home/ScheduleTape'
import RetroLayout from './RetroLayout'

const RetroHome = () => (
  <RetroLayout
    title="DeerHacks 2027"
    description="DeerHacks 2027 — UTM's hackathon. Join 500+ innovators for 36 hours of building, learning, and creating."
  >
    <Hero />
    <div className="retro-collage">
      <About />
      <ScheduleTape />
      <Faq />
    </div>
  </RetroLayout>
)

export default RetroHome
