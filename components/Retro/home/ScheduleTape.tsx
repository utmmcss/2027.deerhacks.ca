import { EVENT_DATE_LABEL, SCHEDULE_TRACKS } from '../content'
import { PopupLink } from '../Popups'
import { Window } from '../win95'

const ScheduleTape = () => (
  <div className="mx-auto max-w-3xl px-3 py-4 sm:px-6">
    <Window id="schedule" title="Schedule" spec="SCHED // ③" className="scroll-mt-24">
      <p className="m-0 mb-2 text-sm font-bold uppercase tracking-[0.3em]">{EVENT_DATE_LABEL}</p>
      <div className="win-sunken mb-3 p-1">
        <div className="win-raised px-2 py-0.5 text-sm">Name</div>
        <ul className="m-0 list-none p-0">
          {SCHEDULE_TRACKS.map((t) => (
            <li key={t} className="px-2 py-1">
              <span aria-hidden="true">📄 </span>
              {t}
            </li>
          ))}
        </ul>
      </div>
      <p className="m-0 mb-3">Pop in the tape for the full schedule.</p>
      <PopupLink name="schedule" className="win-btn no-underline">
        Full schedule
      </PopupLink>
    </Window>
  </div>
)

export default ScheduleTape
