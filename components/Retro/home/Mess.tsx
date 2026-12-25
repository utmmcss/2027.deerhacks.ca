import Link from 'next/link'

import { useFeatureToggle } from '@/contexts/FeatureToggle'

import { applicationsOpen, desktopLinks, type PopupName } from '../content'
import { PopupLink } from '../Popups'
import { XpIcon } from '../win95'

// What is inside the junk files on the home desktop. All jokes, except that two of them lead to sign-up.

/** Pre-register, or Apply once applications open. */
const JoinLink = ({ children, className }: { children: string; className?: string }) => {
  const { toggles } = useFeatureToggle()
  const link = desktopLinks(applicationsOpen(toggles))[0]
  return 'popup' in link ? (
    <PopupLink name={link.popup} className={className}>
      {children}
    </PopupLink>
  ) : (
    <Link href={link.href} className={className}>
      {children}
    </Link>
  )
}

export const Todo = () => (
  <pre className="xp-notepad">
    {`TODO (urgent!!)

[x] coffee
[x] rename the project
[x] rename it back
[ ] fix the bug
[ ] fix what the fix broke
[ ] center the div
[ ] write tests (lol)
[ ] sleep
[ ] `}
    <JoinLink>sign up for DeerHacks</JoinLink>
  </pre>
)

/** Real PyTorch: it learns XOR, very expensively. */
export const MainPy = () => (
  <pre className="xp-notepad">{`import torch
from torch import nn  # nn = nice nice

x = torch.tensor([[0.,0],[0,1],[1,0],[1,1]])
y = torch.tensor([[0.],[1],[1],[0]])
brain = nn.Sequential(
    nn.Linear(2, 64),  # 64 brain cells
    nn.ReLU(),  # relu? i hardly know u
    nn.Linear(64, 1),
    nn.Sigmoid(),  # squish
)
opt = torch.optim.Adam(brain.parameters())

for epoch in range(999999):  # brb, nap
    loss = ((brain(x) - y) ** 2).mean()
    opt.zero_grad()  # forget it all (same)
    loss.backward()  # blame everyone
    opt.step()  # trust me bro
print(brain(x))  # my $4000 GPU can do XOR`}</pre>
)

/** Each "final" version points at the next one, and the last one at sign-up. */
export const WrongZip = ({
  file,
  next,
}: {
  file: string
  next?: { file: string; popup: PopupName }
}) => (
  <div className="flex items-start gap-3">
    <span className="text-[36px]">
      <XpIcon name="question" />
    </span>
    <div className="min-w-0 flex-1 text-sm">
      <p className="m-0 break-words">
        {next
          ? `${file} is not the final version. Try ${next.file}?`
          : `${file} only has a sign-up form in it. Open it?`}
      </p>
      <p className="m-0 mt-4 text-right">
        {next ? (
          <PopupLink name={next.popup} className="win-btn">
            Try it
          </PopupLink>
        ) : (
          <JoinLink className="win-btn">Open it</JoinLink>
        )}
      </p>
    </div>
  </div>
)

export const CopyingFiles = () => (
  <div className="text-sm">
    <p className="m-0">Copying node_modules</p>
    <p className="m-0 truncate">From &apos;Desktop&apos; to &apos;Desktop (2)&apos;</p>
    <div aria-hidden="true" className="win-progress xp-copy-stuck my-3" />
    <p className="m-0">99% done. 4,294,967,296 minutes remaining</p>
  </div>
)

export const Homework = () => <p className="m-0 py-8 text-center text-sm">This folder is empty.</p>

const TRASH = [
  ['sleep_schedule.xls', '2 KB'],
  ['good_variable_names.txt', '0 KB'],
  ['unit_tests', '0 items'],
  ['node_modules', '412,906 items'],
  ['node_modules (2)', '412,907 items'],
]

export const RecycleBin = () => (
  <table className="xp-files">
    <thead>
      <tr>
        <th scope="col">Name</th>
        <th scope="col">Size</th>
      </tr>
    </thead>
    <tbody>
      {TRASH.map(([name, size]) => (
        <tr key={name}>
          <td>{name}</td>
          <td>{size}</td>
        </tr>
      ))}
    </tbody>
  </table>
)
