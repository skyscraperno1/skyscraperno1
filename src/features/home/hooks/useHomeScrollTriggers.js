import { useEffect } from 'react'
import { gsap } from '../../../lib/gsap'
import { landingScrollTriggers } from '../scroll/landingScrollTriggers'

export function useHomeScrollTriggers({
  rootRef,
  progressRef,
  sections,
  onActiveSectionChange,
  onMenuTitlePositionsChange,
}) {
  useEffect(() => {
    const root = rootRef.current
    const progress = progressRef.current

    if (!root || !progress) {
      return undefined
    }

    let refreshFrame
    let removeScrollListeners = () => {}

    const ctx = gsap.context(() => {
      gsap.set(progress, {
        scaleX: 0,
        transformOrigin: 'left center',
      })

      gsap.to(progress, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: landingScrollTriggers.config('global', {
          id: 'home-scroll-progress',
          start: 0,
          end: () => landingScrollTriggers.maxScroll(window),
          scrub: 0.2,
          invalidateOnRefresh: true,
        }),
      })

      const setActiveSection = (sectionId) => {
        onActiveSectionChange(sectionId)
      }

      const getMenuSections = () => sections.slice(1, 4)

      const syncMenuTitlePositions = () => {
        const activationLineTop = progress.getBoundingClientRect().top
        const maxScroll = landingScrollTriggers.maxScroll(window)
        const positions = getMenuSections().map((section) => {
          const element = document.getElementById(section.id)
          const activationPoint = element
            ? window.scrollY + element.getBoundingClientRect().top - activationLineTop
            : 0
          const progressValue = maxScroll > 0 ? activationPoint / maxScroll : 0

          return {
            id: section.id,
            progress: Math.min(Math.max(progressValue, 0), 1),
          }
        })

        onMenuTitlePositionsChange?.(positions)
      }

      const syncActiveSection = () => {
        const activationLineTop = progress.getBoundingClientRect().top
        const activeSection =
          getMenuSections().findLast((section) => {
            const element = document.getElementById(section.id)
            return element
              ? element.getBoundingClientRect().top <= activationLineTop
              : false
          }) ?? null

        setActiveSection(activeSection?.id ?? null)
      }

      const syncNavigationLayout = () => {
        syncMenuTitlePositions()
        syncActiveSection()
      }

      const syncAfterResize = () => {
        landingScrollTriggers.refresh()
        syncNavigationLayout()
      }

      window.addEventListener('scroll', syncActiveSection, { passive: true })
      window.addEventListener('resize', syncAfterResize)
      landingScrollTriggers.addEventListener('refresh', syncNavigationLayout)
      removeScrollListeners = () => {
        window.removeEventListener('scroll', syncActiveSection)
        window.removeEventListener('resize', syncAfterResize)
        landingScrollTriggers.removeEventListener('refresh', syncNavigationLayout)
      }

      refreshFrame = requestAnimationFrame(() => {
        landingScrollTriggers.refresh()
        syncNavigationLayout()
      })
    }, root)

    return () => {
      removeScrollListeners()
      cancelAnimationFrame(refreshFrame)
      ctx.revert()
    }
  }, [rootRef, progressRef, sections, onActiveSectionChange, onMenuTitlePositionsChange])
}
