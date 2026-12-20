import RetroLayout from '@/components/Retro/RetroLayout'
import { PixelDeer, PixelWinterScene, Window } from '@/components/Retro/win95'

/** Development-only page: every Win95 piece. */
export const getStaticProps = () =>
  process.env.NODE_ENV === 'production' ? { notFound: true } : { props: {} }

const RetroKit = () => (
  <RetroLayout title="Retro kit" showFooter={false}>
    <div className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-10">
      <h1 className="osd-fringe text-5xl text-white">Retro kit</h1>

      <Window title="readme.txt - Notepad" titleAs="h2">
        <p className="text-sm">A plain window with body text. Titles truncate with an ellipsis when the window gets too narrow for them to fit.</p>
      </Window>

      <Window title="Winter scene" bodyClassName="!p-1">
        <div className="relative">
          <PixelWinterScene />
          <PixelDeer size={96} title="Pixel deer" className="absolute bottom-1 right-[8%]" />
        </div>
      </Window>

      <Window title="Controls">
        <div className="flex flex-wrap items-center gap-4">
          <button type="button" className="win-btn">OK</button>
          <button type="button" className="win-btn" disabled>Cancel</button>
          <input className="win-field" placeholder="Type here" aria-label="Sample field" />
          <PixelDeer size={48} />
        </div>
      </Window>
    </div>
  </RetroLayout>
)

export default RetroKit
