import { SPONSOR_CONTACT } from '../content'
import { Window } from '../win95'

const faqs = [
  {
    question: 'What is DeerHacks?',
    answer:
      "DeerHacks is the University of Toronto Mississauga's annual hackathon where students come together for 36 hours to build innovative projects, learn new skills, and connect with industry professionals.",
  },
  {
    question: 'Who can participate?',
    answer:
      "DeerHacks is now open to all students! Whether you're a beginner or an experienced developer, applicants from all skill levels are welcome to join.",
  },
  {
    question: 'Do I need a team?',
    answer:
      "You can apply as an individual or with a team of up to 4 members. We'll also have team formation activities at the beginning of the event if you're looking for teammates!",
  },
  {
    question: 'Is there a cost to attend?',
    answer:
      'DeerHacks is completely free! We provide meals, snacks, swag, and everything you need for an amazing hackathon experience.',
  },
  {
    question: 'What should I bring?',
    answer:
      "Bring your laptop, chargers, any hardware you want to hack with, toiletries, and a sleeping bag if you plan to stay overnight. We'll provide the rest!",
  },
  {
    question: "I'm new to hackathons. Can I still participate?",
    answer:
      "Absolutely! DeerHacks is beginner-friendly. We'll have workshops, mentors, and resources to help you learn and build something amazing, regardless of your experience level.",
  },
]

const Faq = () => (
  <div className="mx-auto max-w-3xl px-3 py-4 sm:px-6">
    <Window id="faq" title="Questions?" spec="QUERY // ④" className="scroll-mt-24">
      <div className="win-sunken p-2">
        {faqs.map((f) => (
          <details key={f.question} className="group py-1">
            <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
              <span aria-hidden="true" className="group-open:hidden">📁 </span>
              <span aria-hidden="true" className="hidden group-open:inline">📂 </span>
              {f.question}
            </summary>
            <p className="m-0 py-1 pl-7 text-sm">{f.answer}</p>
          </details>
        ))}
      </div>
      <p className="mb-0 mt-3 text-center">
        Still have questions?{' '}
        <a href={SPONSOR_CONTACT} className="font-bold text-navy underline">
          Email us
        </a>{' '}
        or join our{' '}
        <a href="https://discord.gg/8TH2dRG3pY" target="_blank" rel="noopener noreferrer" className="font-bold text-navy underline">
          Discord
        </a>
      </p>
    </Window>
  </div>
)

export default Faq
