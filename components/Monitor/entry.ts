// Where a page load starts: in the room (Scene 1), already on (Scene 2), or bare (no monitor).
// Import-free so `node --test` can load it directly.

export type EntryMode = 'always' | 'frontPageOnly' | 'remember'
export type Entry = 'bare' | 'scene1' | 'scene2'

/** Routes that never show the monitor; a window that first loads one stays bare (see firstPaintScript). */
export const BARE_ROUTES = ['/login/callback']

const normalize = (pathname: string) => pathname.replace(/\/+$/, '') || '/'

export function entryMode(value: string | undefined): EntryMode {
  return value === 'frontPageOnly' || value === 'remember' ? value : 'always'
}

export function resolveEntry(i: {
  mode: EntryMode
  pathname: string
  bareWindow: boolean
  remembered: boolean
}): Entry {
  const path = normalize(i.pathname)
  if (i.bareWindow || BARE_ROUTES.indexOf(path) >= 0) return 'bare'
  if (i.mode === 'always') return 'scene1'
  if (path !== '/') return 'scene2'
  return i.mode === 'remember' && i.remembered ? 'scene2' : 'scene1'
}

/**
 * Inline script for _document: runs before first paint. Marks the window bare on a bare route
 * (sessionStorage, so it lasts for the tab's lifetime), otherwise hides the page until the
 * monitor is ready by setting html[data-monitor="pending"], and un-hides it after 12 s if React
 * never took over (failed bundle). Uses only document, sessionStorage, location and setTimeout;
 * storage errors (private mode, blocked cookies) mean "not bare".
 */
export function firstPaintScript(bareRoutes: string[]): string {
  return `(function(){var p=location.pathname.replace(/\\/+$/,'')||'/';var bare=${JSON.stringify(
    bareRoutes,
  )}.indexOf(p)>=0;try{if(bare)sessionStorage.setItem('deerhacks-bare','1');else bare=sessionStorage.getItem('deerhacks-bare')==='1'}catch(e){}if(!bare){document.documentElement.dataset.monitor='pending';setTimeout(function(){var d=document.documentElement.dataset;if(d.monitor==='pending')delete d.monitor},12000)}})()`
}
