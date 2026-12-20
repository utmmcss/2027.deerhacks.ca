import { createContext, useContext } from 'react'

import type { Phase } from './engine/stage'

/** Where the page is showing: inside the monitor's screen (active) or as a plain page. */
export type Screen = { active: boolean; scene: Phase | null; scroller: HTMLElement | null; powerOff?: () => void }

export const PLAIN_SCREEN: Screen = { active: false, scene: null, scroller: null }

// Until the room is ready or given up on: the monitor may still take over, so nothing should start yet.
export const PENDING_SCREEN: Screen = { active: true, scene: null, scroller: null }

const ScreenContext = createContext<Screen>(PLAIN_SCREEN)

export const ScreenProvider = ScreenContext.Provider

export const useScreen = () => useContext(ScreenContext)
