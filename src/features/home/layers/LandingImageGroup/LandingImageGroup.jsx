import { useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import groupImage from '@/assets/Group.png'
import groupOverlayImage from '@/assets/Group1.png'
import burgerImage from '@/assets/Burger.png'
import webImage from '@/assets/web.png'
import { introImageMaskTiming } from '../../introVisualTiming'
import {
  getIntroImageTransitionEnd,
  getIntroImageTransitionStart,
  getIntroTitleSwitchStart,
} from '../../introSectionTiming'
import { getWorkImageRevealDistance } from '../../workSectionTiming'
import { gsap } from '@/lib/gsap'
import { landingScrollTriggers } from '../../scroll/landingScrollTriggers'
import { useAnchoredVisualLayerStyle } from '../useAnchoredVisualLayerStyle'
import { useBodyLayerPortal } from '../useBodyLayerPortal'
import { useIntroImageGroupCanvas } from './useIntroImageGroupCanvas'

const introImageLayers = {
  base: groupImage,
  overlay: groupOverlayImage,
}
const landingVisuals = {
  intro: {
    layers: introImageLayers,
    frame: {
      overlay: {
        scale: 1.1835,
        translateXRatio: 0.02,
        translateYRatio: -0.025,
      },
    },
  },
  work: {
    layers: {
      base: burgerImage,
      overlay: null,
    },
    frame: {
      base: {
        scale: 1,
        translateXRatio: 0,
        translateYRatio: 0,
      },
    },
  },
  profile: {
    layers: { base: webImage, overlay: null },
    frame: { base: { scale: 1, translateXRatio: 0, translateYRatio: 0 } },
  },
}

function getSectionScrollTop(section) {
  return section.getBoundingClientRect().top + window.scrollY
}

function getIntroToWorkVisualState(progress) {
  return {
    introExitProgress: gsap.utils.clamp(0, 1, progress),
  }
}

export function LandingImageGroup({ anchorRef, sectionId, sectionRef }) {
  const canvasRef = useRef(null)
  const maskRef = useRef(null)
  const webRef = useRef(null)
  const portalContainer = useBodyLayerPortal({
    id: 'landing-image-group',
    placement: 'first',
  })
  const imageFrameStyle = useAnchoredVisualLayerStyle(anchorRef)
  const canvasSetupKey = portalContainer ? 'mounted' : 'pending'
  const canvasApi = useIntroImageGroupCanvas(
    canvasRef,
    landingVisuals,
    canvasSetupKey,
    imageFrameStyle,
  )
  const canvasApiRef = useRef(canvasApi)
  const imageTransitionStateRef = useRef({
    introExitProgress: 0,
    workRevealProgress: 0,
    workExitProgress: 0,
  })

  canvasApiRef.current = canvasApi

  const syncCanvasState = () => {
    const { introExitProgress, workRevealProgress } = imageTransitionStateRef.current

    canvasApiRef.current.setTransitionState(imageTransitionStateRef.current)

    if (portalContainer) {
      portalContainer.dataset.activeVisual =
        workRevealProgress >= 1 ? 'work' : introExitProgress >= 1 ? 'empty' : 'intro'
    }
  }

  useLayoutEffect(() => {
    if (!portalContainer) {
      return undefined
    }

    portalContainer.className = 'pointer-events-none fixed inset-0 z-[5] h-screen w-screen'
    portalContainer.setAttribute('aria-hidden', 'true')

    return () => {
      portalContainer.className = ''
      portalContainer.removeAttribute('aria-hidden')
    }
  }, [portalContainer])

  useLayoutEffect(() => {
    const profileSection = document.getElementById('profile')
    if (!profileSection) return undefined
    const trigger = landingScrollTriggers.create('profile', {
      id: 'landing-image-group-work-exit', trigger: profileSection,
      start: 'top bottom', end: 'top top', scrub: true, invalidateOnRefresh: true,
      onUpdate: (self) => {
        imageTransitionStateRef.current = { ...imageTransitionStateRef.current, workExitProgress: gsap.utils.clamp(0, 1, self?.progress ?? 0) }
        syncCanvasState()
      },
    })
    return () => trigger.kill()
  }, [portalContainer])

  useLayoutEffect(() => {
    const profileSection = document.getElementById('profile')
    const web = webRef.current
    if (!profileSection || !web) return undefined
    const ctx = gsap.context(() => {
      gsap.set(web, { autoAlpha: 0, scale: 1.06, filter: 'blur(18px)', transformOrigin: '50% 50%' })
      gsap.to(web, {
        autoAlpha: 1, scale: 1, filter: 'blur(0px)', ease: 'none',
        scrollTrigger: landingScrollTriggers.config('profile', {
          id: 'landing-web-fixed-reveal', trigger: profileSection,
          start: 'top bottom', end: 'top top', scrub: true, invalidateOnRefresh: true,
        }),
      })
    }, web)
    return () => ctx.revert()
  }, [portalContainer])

  useLayoutEffect(() => {
    if (!portalContainer) {
      return
    }

    Object.assign(portalContainer.style, {
      bottom: '0px',
      height: '100vh',
      left: '0px',
      right: '0px',
      top: '0px',
      visibility: imageFrameStyle ? 'visible' : 'hidden',
      width: '100vw',
    })
  }, [imageFrameStyle, portalContainer])

  useLayoutEffect(() => {
    if (!portalContainer) {
      return
    }

    portalContainer.dataset.activeVisual = 'intro'
  }, [portalContainer])

  useLayoutEffect(() => {
    const section = sectionRef.current
    const mask = maskRef.current

    if (!section || !mask) {
      return undefined
    }

    const ctx = gsap.context(() => {
      gsap.set(mask, {
        autoAlpha: 1,
        backdropFilter: 'blur(22px) saturate(0.9) brightness(1.04)',
      })

      const timeline = gsap.timeline({
        scrollTrigger: landingScrollTriggers.config(sectionId, {
          id: 'landing-image-mask-intro',
          start: () => getSectionScrollTop(section),
          end: () => (
            getSectionScrollTop(section) +
            window.innerHeight * introImageMaskTiming.pinScrollMultiplier
          ),
          scrub: true,
          invalidateOnRefresh: true,
        }),
      })

      timeline
        .to(
          mask,
          {
            autoAlpha: 0,
            backdropFilter: 'blur(0px) saturate(1) brightness(1)',
            duration: introImageMaskTiming.blurDuration,
            ease: 'none',
          },
          introImageMaskTiming.blurStartTime,
        )
        .to({}, { duration: introImageMaskTiming.blurHoldDuration })
    }, mask)

    const refreshFrame = requestAnimationFrame(() => {
      landingScrollTriggers.refresh()
    })

    return () => {
      cancelAnimationFrame(refreshFrame)
      ctx.revert()
    }
  }, [sectionId, sectionRef, portalContainer])

  useLayoutEffect(() => {
    const section = sectionRef.current

    if (!section) {
      return undefined
    }

    const syncVisualProgress = (self) => {
      const progress = self?.progress ?? 0
      const visualState = getIntroToWorkVisualState(progress)

      imageTransitionStateRef.current = {
        ...imageTransitionStateRef.current,
        ...visualState,
      }
      syncCanvasState()
    }

    const trigger = landingScrollTriggers.create(sectionId, {
      id: 'landing-image-group-intro-to-work-distortion',
      start: () => (
        getIntroImageTransitionStart(
          getIntroTitleSwitchStart(section, window.innerHeight),
          window.innerHeight,
        )
      ),
      end: () => (
        getIntroImageTransitionEnd(
          getIntroTitleSwitchStart(section, window.innerHeight),
          window.innerHeight,
        )
      ),
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: syncVisualProgress,
      onRefresh: syncVisualProgress,
    })

    const refreshFrame = requestAnimationFrame(() => {
      landingScrollTriggers.refresh()
    })

    return () => {
      cancelAnimationFrame(refreshFrame)
      trigger.kill()
    }
  }, [sectionId, sectionRef, portalContainer])

  useLayoutEffect(() => {
    const workSection = document.getElementById('work')

    if (!workSection) {
      return undefined
    }

    const syncWorkRevealProgress = (self) => {
      const progress = gsap.utils.clamp(0, 1, self?.progress ?? 0)

      imageTransitionStateRef.current = {
        ...imageTransitionStateRef.current,
        workRevealProgress: progress,
      }
      syncCanvasState()
    }

    const trigger = landingScrollTriggers.create('work', {
      id: 'landing-image-group-work-reveal',
      trigger: workSection,
      start: 'top top',
      end: () => `+=${getWorkImageRevealDistance(window.innerHeight)}`,
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: syncWorkRevealProgress,
      onRefresh: syncWorkRevealProgress,
    })

    const refreshFrame = requestAnimationFrame(() => {
      landingScrollTriggers.refresh()
    })

    return () => {
      cancelAnimationFrame(refreshFrame)
      trigger.kill()
    }
  }, [portalContainer])

  if (!portalContainer) {
    return null
  }

  return createPortal(
    <>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 z-0 block size-full"
        aria-hidden="true"
      />
      <img ref={webRef} src={webImage} alt="" className="pointer-events-none absolute inset-0 z-[1] block h-full w-full object-cover" aria-hidden="true" />
      <div
        id="landing-image-mask"
        ref={maskRef}
        data-body-layer="landing-image-mask"
        className="pointer-events-none absolute inset-0 z-[2] bg-[#f1f1f1]/44"
        aria-hidden="true"
      />
    </>,
    portalContainer,
  )
}
