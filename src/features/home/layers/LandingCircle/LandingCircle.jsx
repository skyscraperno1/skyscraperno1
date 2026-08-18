import { useEffect, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { gsap } from '@/lib/gsap'
import {
  getIntroCircleExitMotionEnd,
  getIntroCircleExitMotionStart,
  getIntroTitleSwitchStart,
} from '../../introSectionTiming'
import { getIntroImageMaskFadeCompleteDistance } from '../../introVisualTiming'
import { landingScrollTriggers } from '../../scroll/landingScrollTriggers'
import { isProgrammaticScrollActive } from '../../scroll/programmaticScroll'
import { useAnchoredVisualLayerStyle } from '../useAnchoredVisualLayerStyle'
import { useBodyLayerPortal } from '../useBodyLayerPortal'

function getSectionScrollTop(section) {
  return section.getBoundingClientRect().top + window.scrollY
}

function getCircleIntroExitMotion(portalContainer) {
  const left = parseFloat(portalContainer.style.left) || 0
  const top = parseFloat(portalContainer.style.top) || 0
  const width = parseFloat(portalContainer.style.width) || portalContainer.offsetWidth
  const rightEdgeX = window.innerWidth - (left + width)
  const centerX = window.innerWidth / 2 - (left + width / 2)

  return {
    centerX,
    rightEdgeX,
  }
}

export function LandingCircle({ anchorRef, sectionId, sectionRef }) {
  const ringRevealRef = useRef(null)
  const ringRef = useRef(null)
  const ringCircleRef = useRef(null)
  const portalContainer = useBodyLayerPortal({
    id: 'landing-circle',
    placement: 'last',
  })
  const layerStyle = useAnchoredVisualLayerStyle(anchorRef)

  useLayoutEffect(() => {
    if (!portalContainer) {
      return undefined
    }

    portalContainer.className = 'pointer-events-none fixed z-10 aspect-square'
    portalContainer.setAttribute('aria-hidden', 'true')

    return () => {
      portalContainer.className = ''
      portalContainer.removeAttribute('aria-hidden')
    }
  }, [portalContainer])

  useLayoutEffect(() => {
    if (!portalContainer) {
      return
    }

    Object.assign(
      portalContainer.style,
      layerStyle ? { ...layerStyle, visibility: 'visible' } : { visibility: 'hidden' },
    )
  }, [layerStyle, portalContainer])

  useEffect(() => {
    const section = sectionRef.current
    const ringReveal = ringRevealRef.current
    const ring = ringRef.current
    const ringCircle = ringCircleRef.current

    if (!section || !ringReveal || !ring || !ringCircle) {
      return undefined
    }

    let rotation = 0
    let circleState = 'hidden'
    let isCircleActive = false
    const baseSpeed = 4
    const minSpeed = -64
    const maxSpeed = 72
    const scrollDeltaScale = 0.85
    const maxScrollSpeedShift = 68
    const ringScrollActionDuration = 0.42
    const ringActionState = {
      baseSpeedProgress: 0,
      scrollSpeedShift: 0,
    }
    let currentSpeed = 0
    let previousScrollY = window.scrollY
    let isRingTickerRunning = false
    let scrollInteractionUnlockTime = 0
    let ringScrollActionTimeline
    let ringRevealTimeline
    let ringBaseSpeedTimeline
    const setRingRotation = gsap.quickSetter(ring, 'rotate', 'deg')
    const clampRingSpeed = gsap.utils.clamp(minSpeed, maxSpeed)
    const clampScrollShift = gsap.utils.clamp(-maxScrollSpeedShift, maxScrollSpeedShift)
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const isRevealAnimating = () => Boolean(ringRevealTimeline?.isActive())

    const resetScrollMotionState = () => {
      ringScrollActionTimeline?.kill()
      ringBaseSpeedTimeline?.kill()
      currentSpeed = 0
      ringActionState.baseSpeedProgress = 0
      ringActionState.scrollSpeedShift = 0
      previousScrollY = window.scrollY
    }

    const startRingTicker = () => {
      if (isRingTickerRunning || prefersReducedMotion) {
        return
      }

      gsap.ticker.add(updateRingRotation)
      isRingTickerRunning = true
    }

    const stopRingTicker = () => {
      if (!isRingTickerRunning) {
        return
      }

      gsap.ticker.remove(updateRingRotation)
      isRingTickerRunning = false
    }

    const playRingScrollAction = (scrollDelta) => {
      if (
        !isCircleActive ||
        isRevealAnimating() ||
        Date.now() < scrollInteractionUnlockTime ||
        prefersReducedMotion ||
        isProgrammaticScrollActive() ||
        scrollDelta === 0
      ) {
        return
      }

      const isScrollingDown = scrollDelta > 0
      const scrollAmount = Math.min(Math.abs(scrollDelta) * scrollDeltaScale, maxScrollSpeedShift)
      const actionSpeedShift = isScrollingDown
        ? clampScrollShift(scrollAmount)
        : clampScrollShift(-baseSpeed - scrollAmount)

      ringScrollActionTimeline?.kill()
      ringActionState.scrollSpeedShift = actionSpeedShift
      currentSpeed +=
        (
          clampRingSpeed(baseSpeed * ringActionState.baseSpeedProgress + ringActionState.scrollSpeedShift) -
          currentSpeed
        ) * 0.75

      ringScrollActionTimeline = gsap
        .timeline({
          defaults: {
            ease: 'power2.out',
          },
        })
        .to(
          ringActionState,
          {
            scrollSpeedShift: 0,
            duration: ringScrollActionDuration,
          },
          0,
        )
    }

    const updateSpeedFromScrollPosition = () => {
      const scrollDelta = window.scrollY - previousScrollY
      previousScrollY = window.scrollY
      playRingScrollAction(scrollDelta)
    }

    const updateSpeedFromWheel = (event) => {
      playRingScrollAction(event.deltaY)
    }

    const updateRingRotation = (_time, deltaTime) => {
      if (!isCircleActive || isRevealAnimating() || prefersReducedMotion) {
        return
      }

      currentSpeed +=
        (
          clampRingSpeed(baseSpeed * ringActionState.baseSpeedProgress + ringActionState.scrollSpeedShift) -
          currentSpeed
        ) * 0.24
      rotation += currentSpeed * (deltaTime / 1000)
      setRingRotation(rotation)
    }

    const ctx = gsap.context(() => {
      gsap.set(ring, {
        transformOrigin: '50% 50%',
      })
      gsap.set(portalContainer, {
        y: 0,
      })
      gsap.set(ringReveal, {
        autoAlpha: 0,
        scale: 0.5,
        transformOrigin: '50% 50%',
      })
      gsap.set(ringCircle, {
        scale: 1,
        svgOrigin: '50 50',
      })

      landingScrollTriggers.create(sectionId, {
        id: 'landing-circle-intro-speed',
        trigger: section,
        start: 'top top',
        end: '+=220%',
        invalidateOnRefresh: true,
        onUpdate: updateSpeedFromScrollPosition,
      })

      landingScrollTriggers.create(sectionId, {
        id: 'landing-circle-intro-reveal',
        start: () => (
          getSectionScrollTop(section) +
          getIntroImageMaskFadeCompleteDistance(window.innerHeight)
        ),
        end: () => (
          getSectionScrollTop(section) +
          getIntroImageMaskFadeCompleteDistance(window.innerHeight)
        ),
        invalidateOnRefresh: true,
        onEnter: () => {
          if (circleState === 'revealing' || circleState === 'active') {
            return
          }

          ringRevealTimeline?.kill()
          circleState = 'revealing'
          isCircleActive = false
          stopRingTicker()
          resetScrollMotionState()
          ringRevealTimeline = gsap.to(ringReveal, {
            autoAlpha: 1,
            scale: 1,
            duration: prefersReducedMotion ? 0 : 0.56,
            ease: 'power3.out',
            onComplete: () => {
              circleState = 'active'
              rotation = 0
              currentSpeed = 0
              ringActionState.baseSpeedProgress = 0
              ringActionState.scrollSpeedShift = 0
              setRingRotation(rotation)
              previousScrollY = window.scrollY
              scrollInteractionUnlockTime = Date.now() + 900
              isCircleActive = true
              startRingTicker()
              ringBaseSpeedTimeline = gsap.to(ringActionState, {
                baseSpeedProgress: 1,
                duration: prefersReducedMotion ? 0 : 0.45,
                ease: 'power2.out',
              })
            },
          })
        },
        onLeaveBack: () => {
          if (circleState === 'hidden') {
            return
          }

          ringRevealTimeline?.kill()
          circleState = 'hidden'
          isCircleActive = false
          stopRingTicker()
          rotation = 0
          resetScrollMotionState()
          setRingRotation(rotation)
          gsap.set(ringReveal, {
            autoAlpha: 0,
            scale: 0.5,
          })
        },
      })

      const exitMotionTimeline = gsap.timeline({
        scrollTrigger: landingScrollTriggers.config(sectionId, {
          id: 'landing-circle-intro-exit-motion',
          start: () => (
            getIntroCircleExitMotionStart(
              getIntroTitleSwitchStart(section, window.innerHeight),
              window.innerHeight,
            )
          ),
          end: () => (
            getIntroCircleExitMotionEnd(
              getIntroTitleSwitchStart(section, window.innerHeight),
              window.innerHeight,
            )
          ),
          scrub: true,
          invalidateOnRefresh: true,
        }),
      })

      const profileSection = document.getElementById('profile')
      if (profileSection) {
        gsap.timeline({
          scrollTrigger: landingScrollTriggers.config('profile', {
            id: 'landing-circle-work-exit', trigger: profileSection,
            start: 'top bottom', end: 'top top', scrub: true, invalidateOnRefresh: true,
          }),
        }).to(ringReveal, { scale: 0, autoAlpha: 0, ease: 'none' })
      }

      exitMotionTimeline
        .to(
          portalContainer,
          {
            x: () => getCircleIntroExitMotion(portalContainer).rightEdgeX,
            duration: 0.52,
            ease: 'none',
          },
          0,
        )
        .to(
          portalContainer,
          {
            x: () => getCircleIntroExitMotion(portalContainer).centerX,
            duration: 0.48,
            ease: 'none',
          },
          '>',
        )

      window.addEventListener('scroll', updateSpeedFromScrollPosition, { passive: true })
      window.addEventListener('wheel', updateSpeedFromWheel, { passive: true })
    }, ring)

    const refreshFrame = requestAnimationFrame(() => {
      landingScrollTriggers.refresh()
    })

    return () => {
      cancelAnimationFrame(refreshFrame)
      window.removeEventListener('scroll', updateSpeedFromScrollPosition)
      window.removeEventListener('wheel', updateSpeedFromWheel)
      ringScrollActionTimeline?.kill()
      ringRevealTimeline?.kill()
      ringBaseSpeedTimeline?.kill()
      stopRingTicker()
      ctx.revert()
    }
  }, [sectionId, sectionRef, portalContainer])

  if (!portalContainer) {
    return null
  }

  return createPortal(
    <div
      ref={ringRevealRef}
      className="pointer-events-none absolute inset-0 z-10 size-full overflow-visible"
      aria-hidden="true"
    >
      <svg
        ref={ringRef}
        className="pointer-events-none absolute inset-0 size-full overflow-visible"
        viewBox="0 0 100 100"
        fill="none"
      >
        <circle
          ref={ringCircleRef}
          cx="50"
          cy="50"
          r="48"
          stroke="#111111"
          strokeOpacity="0.42"
          strokeWidth="1.5"
          strokeDasharray="14 7"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>,
    portalContainer,
  )
}
