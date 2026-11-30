/* eslint-disable @typescript-eslint/naming-convention */
import { createElementID } from '@aarsteinmedia/lottie-web/utils'
import {
  useCallback,
  useEffect,
  useRef,
  useState
} from 'react'

import type { PlayerAction } from '@/types'

import {
  PlayerDispatchContext,
  PlayerStateContext,
  PlayerStateRefContext,
  type PlayerConfig
} from '@/context/AppContext'
import { createInitialState, playerReducer } from '@/context/playerReducer'

type Props = Readonly<PlayerConfig> & { children: React.ReactNode }

export default function AppProvider(props: Props) {
  const { children, ...stateProps } = props,
    [state, setState] = useState(() => createInitialState({
      ...stateProps,
      id: props.id ?? createElementID(),
      src: props.src ?? null
    })),
    stateRef = useRef(state),

    dispatch = useCallback((action: PlayerAction) => {
      const next = playerReducer(stateRef.current, action)

      if (next === stateRef.current) {
        return
      }

      stateRef.current = next
      setState(next)
    }, [setState]),

    {
      animateOnScroll,
      autoplay,
      controls,
      id,
      loop,
      mode,
      renderer,
      simple,
      src,
      subframe
    } = props

  useEffect(() => {
    // eslint-disable-next-line react-you-might-not-need-an-effect/no-derived-state
    dispatch({patch: {
      animateOnScroll,
      autoplay,
      controls,
      loop,
      mode,
      renderer,
      simple,
      src: src ?? null,
      subframe,
      ...id ? { id } : {}
    }, type: 'SYNC_CONFIG'})
  }, [
    animateOnScroll,
    autoplay,
    controls,
    dispatch,
    id,
    loop,
    mode,
    renderer,
    simple,
    src,
    subframe
  ])

  return (
    <PlayerDispatchContext value={dispatch}>
      <PlayerStateRefContext value={stateRef}>
        <PlayerStateContext value={state}>
          {children}
        </PlayerStateContext>
      </PlayerStateRefContext>
    </PlayerDispatchContext>
  )
}
