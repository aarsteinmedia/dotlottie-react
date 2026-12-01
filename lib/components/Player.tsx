import type { AnimationSegment, AnimationSettings } from '@aarsteinmedia/lottie-web'

import { clamp, RendererType } from '@aarsteinmedia/lottie-web/utils'
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react'

import type { PlayerProps } from '@/types'

import { useAnimateOnScroll } from '@/hooks/useAnimateOnScroll'
import {
  usePlayerDispatch,
  usePlayerStateRef,
  usePlayerStore
} from '@/hooks/useApp'
import { useLottieInstance } from '@/hooks/useLottieInstance'
import { usePlayback } from '@/hooks/usePlayback'
import { usePlayerEvents } from '@/hooks/usePlayerEvents'
import { useVisibility } from '@/hooks/useVisibility'
import styles from '@/styles/player.module.css'
import { classnames } from '@/utils'
import { ObjectFit, PlayerState } from '@/utils/enums'
import { getDotLottieModule } from '@/utils/getDotLottieModule'

const Controls = lazy(() => import('@/components/Controls')),
  ErrorMessage = lazy(() => import('@/components/ErrorMessage'))

/**
 * DotLottie Player.
 */
export default function Player({
  background,
  className = '',
  description,
  direction = 1,
  hover,
  intermission,
  loadAnimation,
  loopLimit = 0,
  objectFit = ObjectFit.Contain,
  objectPosition = 'center',
  onComplete,
  onError: onLoadError,
  onFrame,
  onLoad,
  onLoop,
  ref,
  renderer = RendererType.SVG,
  speed = 1,
  subframe,
  ...rest
}: PlayerProps) {
  const dispatch = usePlayerDispatch(),
    stateRef = usePlayerStateRef(),
    { config, playback: { playerState } } = usePlayerStore(),
    containerRef = useRef<HTMLElement>(null),
    {
      animationEventsRef,
      animationRef,
      load,
      setDirection,
      setLoop,
      setSpeed,
      setSubframe,
      switchInstance,
    } = useLottieInstance({
      containerRef,
      direction,
      loadAnimation,
      objectFit,
      onLoadError,
      renderer,
      speed,
      subframe,
    }),

    {
      freeze,
      pause,
      play,
      seek,
      stop
    } = usePlayback({ animationRef }),

    /**
     * Skip to previous animation.
     */
    previous = useCallback(() => {
      const { playback } = stateRef.current,
        target = clamp(playback.currentAnimation - 1, 0)

      if (target === playback.currentAnimation) {
        return
      }

      switchInstance(target)
    }, [stateRef, switchInstance]),

    /**
     * Skip to next animation.
     */
    next = useCallback(() => {
      const { asset, playback } = stateRef.current,
        target = clamp(
          playback.currentAnimation + 1,
          0,
          asset.animations.length - 1
        )

      if (target === playback.currentAnimation) {
        return
      }

      switchInstance(target)
    }, [stateRef, switchInstance]),

    setLoopsCompleted = useCallback((value: number) => {
      dispatch({ patch: { loopsCompleted: value }, type: 'SET_PLAYBACK' })
    }, [dispatch]),

    setMultiAnimationSettings = useCallback((settings: AnimationSettings[]) => {
      dispatch({ settings, type: 'SET_MULTI_ANIMATION_SETTINGS' })
    }, [dispatch]),

    setSegment = useCallback((segment: AnimationSegment) => {
      dispatch({ segment, type: 'SET_SEGMENT' })
    }, [dispatch]),

    { getIsVisible } = useVisibility({
      animationRef,
      containerRef,
      freeze,
      play
    })

  useAnimateOnScroll(containerRef, animationRef)

  useEffect(() => {
    void load(config.src)
  }, [config.src, load])

  useImperativeHandle(
    ref,
    () => {
      return {
        addAnimation: async (...args) => {
          const { addAnimation } = await getDotLottieModule()

          return addAnimation(...args)
        },
        convert: async (...args) => {
          const { convert } = await getDotLottieModule()

          return convert(...args)
        },
        getIsVisible,
        load,
        next,
        pause,
        play,
        previous,
        seek,
        setDirection,
        setLoop,
        setLoopsCompleted,
        setMultiAnimationSettings,
        setSegment,
        setSpeed,
        setSubframe,
        stop
      }
    },
    [
      getIsVisible,
      load,
      next,
      pause,
      play,
      previous,
      seek,
      setLoopsCompleted,
      setDirection,
      setLoop,
      setMultiAnimationSettings,
      setSegment,
      setSpeed,
      setSubframe,
      stop
    ]
  )

  usePlayerEvents({
    animationEventsRef,
    animationRef,
    containerRef,
    hover,
    intermission,
    loopLimit,
    next,
    onComplete,
    onError: onLoadError,
    onFrame,
    onLoad,
    onLoop,
    play,
    stop,
    switchInstance
  })

  return (
    <div
      lang={config.lang}
      data-controls={config.controls}
      data-object-fit={objectFit}
      data-renderer={renderer}
      role="group"
      className={classnames([
        styles.dotLottie,
        'dotlottie-element',
        className
      ])}
      {...rest}
    >
      <figure
        className={styles.animation}
        aria-hidden={(!description && !config.controls) || undefined}
        ref={containerRef}
        style={{
          background,
          objectPosition
        }}
      >
        {playerState === PlayerState.Error
          && (
            <Suspense>
              <div className={styles.error}>
                <ErrorMessage />
              </div>
            </Suspense>
          )}
        {description && <figcaption>{description}</figcaption>}
      </figure>
      {config.controls && playerState !== PlayerState.Error
        && (
          <Suspense>
            <Controls
              animationRef={animationRef}
              containerRef={containerRef}
              freeze={freeze}
              next={next}
              pause={pause}
              play={play}
              previous={previous}
              seek={seek}
              setLoop={setLoop}
              stop={stop}
            />
          </Suspense>
        )}
    </div>
  )
}
