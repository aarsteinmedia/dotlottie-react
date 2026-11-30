import type { AnimationItem } from '@aarsteinmedia/lottie-web'

import { clamp } from '@aarsteinmedia/lottie-web/utils'
import { useEffect, useRef } from 'react'

import {
  usePlayerDispatch,
  usePlayerPlayback,
  usePlayerStateRef,
  usePlayerStore
} from '@/hooks/useApp'
import { usePlayback } from '@/hooks/usePlayback'
import { HAS_VT_SUPPORT } from '@/utils/constants'
import { getSeeker } from '@/utils/getSeeker'

const _canDriveTimeline = ({ source }: ViewTimeline) => {
    if (!source || source === document.scrollingElement) {
      return true
    }

    return getComputedStyle(source).overflowY !== 'hidden'
      && source.scrollHeight > source.clientHeight
  },
  getScrollProgress = (container: HTMLElement | null, scrollProbe: React.RefObject<Animation | null>) => {
    if (!container) {
      return null
    }

    if (HAS_VT_SUPPORT) {
      const timeline = new ViewTimeline({ axis: 'block', subject: container }),
        canDriveTimeline = _canDriveTimeline(timeline)

      if (canDriveTimeline) {
        scrollProbe.current ??= container.animate({ '--dotlottie-scroll': [0, 1] }, {
          fill: 'both',
          rangeEnd: 'cover 100%',
          rangeStart: 'cover 0%',
          timeline
        })

        return scrollProbe.current.effect?.getComputedTiming().progress ?? null
      }

      if (process.env.NODE_ENV !== 'production') {
        console.warn('[dotlottie-react] animateOnScroll: the player\'s nearest scrolling ancestor cannot '
          + 'scroll, so its ViewTimeline would never advance. This is almost always an ancestor '
          + 'with `overflow: hidden` — use `overflow: clip` instead. Falling back to viewport '
          + 'measurement.', timeline.source)
      }
    }

    const { height, top } = container.getBoundingClientRect(),
      viewport = visualViewport?.height ?? innerHeight

    return clamp(
      (viewport - top) / (viewport + height),
      0,
      1
    )
  }

export function useAnimateOnScroll(containerRef: React.RefObject<HTMLElement | null>, animationRef: React.RefObject<AnimationItem | null>) {
  const { isInView } = usePlayerPlayback(),
    scrollLoopIdRef = useRef<number>(null),
    scrollProbeRef = useRef<Animation>(null),
    prevFrameRef = useRef(0),
    stateRef = usePlayerStateRef(),
    dispatch = usePlayerDispatch(),
    { pause, play } = usePlayback({ animationRef }),

    /**
     * Subscribed to – rather than read from the state ref – so that the loop
     * reacts to `animateOnScroll` being toggled after the initial render.
     */
    { config: { animateOnScroll: hasAnimateOnScroll, autoplay: hasAutoplay } } = usePlayerStore(),
    hadAnimateOnScrollRef = useRef(hasAnimateOnScroll),

    applyScrollProgress = () => {
      const { config } = stateRef.current

      if (!config.animateOnScroll || !animationRef.current) {
        return
      }

      const progress = getScrollProgress(containerRef.current, scrollProbeRef)

      if (progress === null) {
        return
      }

      const { totalFrames } = animationRef.current,
        newFrame = progress * (totalFrames - 1),
        epsilon = config.subframe ? 0.1 : 0.5

      if (Math.abs(newFrame - prevFrameRef.current) < epsilon) {
        return
      }

      prevFrameRef.current = newFrame
      animationRef.current.goToAndStop(newFrame, true)
      dispatch({ patch: { seeker: getSeeker(animationRef.current) }, type: 'SET_PLAYBACK' })
    },
    scrollLoop = () => {
      scrollLoopIdRef.current = requestAnimationFrame(scrollLoop)
      applyScrollProgress()
    },
    startScrollLoopRef = useRef(() => {
      scrollLoopIdRef.current ??= requestAnimationFrame(scrollLoop)
    }),
    stopScrollLoopRef = useRef(() => {
      if (scrollLoopIdRef.current === null) {
        return
      }

      cancelAnimationFrame(scrollLoopIdRef.current)
      scrollLoopIdRef.current = null

      applyScrollProgress()
    }),
    disposeScrollProbeRef = useRef(() => {
      scrollProbeRef.current?.cancel()
      scrollProbeRef.current = null
      prevFrameRef.current = 0
    }),

    /**
     * Hand playback over to – or back from – the scroll loop.
     */
    handOverPlaybackRef = useRef((isScrollDriven: boolean, isAutoplaying: boolean) => {
      if (!animationRef.current) {
        return
      }

      if (isScrollDriven) {
        // Seek on the next tick, no matter where playback left off.
        prevFrameRef.current = Number.NEGATIVE_INFINITY
        pause()

        return
      }

      disposeScrollProbeRef.current()

      if (isAutoplaying) {
        play()
      }
    })

  useEffect(() => {
    if (hadAnimateOnScrollRef.current === hasAnimateOnScroll) {
      return
    }

    hadAnimateOnScrollRef.current = hasAnimateOnScroll

    handOverPlaybackRef.current(hasAnimateOnScroll ?? false, hasAutoplay ?? false)
  }, [hasAnimateOnScroll, hasAutoplay])

  useEffect(() => {
    const stop = stopScrollLoopRef.current

    if (!hasAnimateOnScroll || !isInView) {
      stop()

      return
    }

    startScrollLoopRef.current()

    return stop
  }, [hasAnimateOnScroll, isInView])

  useEffect(() => disposeScrollProbeRef.current, [])
}
