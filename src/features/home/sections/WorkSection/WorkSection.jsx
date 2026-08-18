import { useLayoutEffect, useRef } from 'react'
import { ArrowDown } from 'lucide-react'
import { motion } from 'motion/react'
import { gsap } from '@/lib/gsap'
import { landingScrollTriggers } from '../../scroll/landingScrollTriggers'
import { beginProgrammaticScroll } from '../../scroll/programmaticScroll'
import { getWorkImageRevealDistance } from '../../workSectionTiming'

const discoverText = 'DISCOVER'

export function WorkSection({ section }) {
  const sectionRef = useRef(null)

  const handleDiscoverClick = () => {
    const profileSection = document.getElementById('profile')

    if (!profileSection) {
      return
    }

    landingScrollTriggers.refresh()

    const target = Math.min(
      profileSection.getBoundingClientRect().top + window.scrollY,
      landingScrollTriggers.maxScroll(window),
    )
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    beginProgrammaticScroll()
    window.scrollTo({
      top: target,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    })
  }

  useLayoutEffect(() => {
    const sectionElement = sectionRef.current

    if (!sectionElement) {
      return undefined
    }

    const ctx = gsap.context(() => {
      const timeline = gsap.timeline({
        scrollTrigger: landingScrollTriggers.config(section.id, {
          id: 'work-image-reveal-pin',
          trigger: sectionElement,
          start: 'top top',
          end: () => `+=${getWorkImageRevealDistance(window.innerHeight)}`,
          pin: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        }),
      })

      timeline.to({}, { duration: 1 })

      const exitContent = gsap.utils.toArray('[data-work-exit-content]', sectionElement)
      const profileSection = document.getElementById('profile')
      if (profileSection && exitContent.length) {
        gsap.set(exitContent, { filter: 'blur(0px)' })
        gsap.to(exitContent, { filter: 'blur(12px)', ease: 'none', scrollTrigger: landingScrollTriggers.config('profile', { id: 'work-content-exit-blur', trigger: profileSection, start: 'top bottom', end: 'top top', scrub: true, invalidateOnRefresh: true }) })
      }
    }, sectionElement)

    const refreshFrame = requestAnimationFrame(() => {
      landingScrollTriggers.refresh()
    })

    return () => {
      cancelAnimationFrame(refreshFrame)
      ctx.revert()
    }
  }, [section.id])

  return (
    <section
      ref={sectionRef}
      id={section.id}
      className="relative mx-auto grid h-screen w-full max-w-[93.75vw] grid-cols-1 overflow-visible bg-transparent px-5 pt-24 pb-[3.125vw] sm:px-8 lg:grid-cols-[minmax(360px,0.72fr)_minmax(420px,1fr)] lg:px-10 lg:pt-26"
    >
      <div className="relative z-30 flex min-h-0 items-end">
        <h1 data-work-exit-content
          className="mb-[calc(7svh+30px)] text-[clamp(58px,6.2svw,132px)] font-[300] leading-[0.94] tracking-[0] text-[#111] max-below-desktop:text-[3.71429rem] max-below-desktop:leading-[0.98] max-mobile:text-[2.85714rem] max-mobile:leading-[1.02]"
          style={{
            letterSpacing: 0,
            WebkitFontSmoothing: 'antialiased',
          }}
        >
          <span className="block whitespace-nowrap">Refine data</span>
          <span className="block whitespace-nowrap">Into Intelligence</span>
        </h1>
      </div>

      <div className="pointer-events-none relative z-10 min-h-0" aria-hidden="true" />

      <div data-work-exit-content className="absolute bottom-[3.125vw] right-0 z-30 flex w-full flex-col gap-5 sm:w-[min(34vw,626px)]">
        <p className="intro-tone-contrast max-w-[620px] text-[clamp(20px,1.35svw,30px)] leading-[1.1538461538] max-below-desktop:text-[1.2857142857rem] max-below-desktop:leading-[1.1538461538] max-mobile:text-[1.1428571429rem] max-mobile:leading-[1.1538461538]">
          Agentic intelligence and predictive intelligence powered by private data
        </p>

        <div className="flex w-full flex-col gap-2">
          <motion.button
            type="button"
            aria-label="Scroll to profile section"
            onClick={handleDiscoverClick}
            initial="rest"
            whileHover="hover"
            whileFocus="hover"
            className="flex cursor-pointer items-center justify-between text-left outline-none focus-visible:ring-2 focus-visible:ring-[#111]/35 focus-visible:ring-offset-4 focus-visible:ring-offset-[#f1f1f1]"
          >
            <span className="relative block overflow-hidden font-semibold uppercase leading-none tracking-[0.04em] text-[#111]/58">
              <span className="sr-only">{discoverText}</span>
              <span className="flex" aria-hidden="true">
                {discoverText.split('').map((letter, index) => (
                  <motion.span
                    key={`work-discover-current-${letter}-${index}`}
                    className="block"
                    variants={{
                      rest: { y: '0%' },
                      hover: { y: '115%' },
                    }}
                    transition={{
                      duration: 0.34,
                      delay: index * 0.018,
                      ease: [0.4, 0, 0.2, 1],
                    }}
                  >
                    {letter}
                  </motion.span>
                ))}
              </span>
              <span className="absolute inset-0 flex" aria-hidden="true">
                {discoverText.split('').map((letter, index) => (
                  <motion.span
                    key={`work-discover-next-${letter}-${index}`}
                    className="block"
                    variants={{
                      rest: { y: '-115%' },
                      hover: { y: '0%' },
                    }}
                    transition={{
                      duration: 0.48,
                      delay: 0.06 + index * 0.03,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    {letter}
                  </motion.span>
                ))}
              </span>
            </span>
            <span
              className="relative grid size-6 place-items-center overflow-hidden text-[#111]/55"
              aria-hidden="true"
            >
              <motion.span
                className="grid size-6 place-items-center"
                variants={{
                  rest: { y: 0 },
                  hover: { y: 28 },
                }}
                transition={{ duration: 0.34, ease: [0.4, 0, 0.2, 1] }}
              >
                <ArrowDown size={20} strokeWidth={1.7} />
              </motion.span>
              <motion.span
                className="absolute inset-0 grid place-items-center"
                variants={{
                  rest: { y: -28 },
                  hover: { y: 0 },
                }}
                transition={{ duration: 0.48, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
              >
                <ArrowDown size={20} strokeWidth={1.7} />
              </motion.span>
            </span>
          </motion.button>
          <span className="h-px w-full bg-[#111]/42" />
        </div>
      </div>
    </section>
  )
}
