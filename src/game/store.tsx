// =============================================================
// Dead Letter Office — React context + provider + hook
// =============================================================

import {
  createContext,
  useCallback,
  useContext,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react'

import { initialState, reducer } from './reducer'
import { cancelScheduled } from './schedule'
import type { Action, GameState } from './types'

// ----- Context types ----------------------------------------

interface GameContextValue {
  state: GameState
  dispatch: Dispatch<Action>
}

// ----- Context creation -------------------------------------

const GameContext = createContext<GameContextValue | null>(null)

// ----- Provider ---------------------------------------------

interface GameProviderProps {
  children: ReactNode
}

export function GameProvider({ children }: GameProviderProps) {
  const [state, rawDispatch] = useReducer(reducer, initialState)
  // RESET also cancels pending delayed actions (email arrivals etc.)
  const dispatch = useCallback<Dispatch<Action>>(
    (action) => {
      if (action.type === 'RESET') cancelScheduled()
      rawDispatch(action)
    },
    [],
  )
  return (
    <GameContext.Provider value={{ state, dispatch }}>
      {children}
    </GameContext.Provider>
  )
}

// ----- Hook -------------------------------------------------

/**
 * Access game state and dispatch from any component inside <GameProvider>.
 * Throws if called outside the provider — this is intentional; it surfaces
 * wiring mistakes early rather than producing silent undefined behaviour.
 */
export function useGame(): GameContextValue {
  const ctx = useContext(GameContext)
  if (ctx === null) {
    throw new Error('useGame must be called inside <GameProvider>')
  }
  return ctx
}
