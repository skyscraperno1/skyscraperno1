import { useLayoutEffect, useRef } from 'react'
import { ArrowDown } from 'lucide-react'
import { motion } from 'motion/react'
import { gsap } from '@/lib/gsap'
import { LandingImageGroup } from '../../layers/LandingImageGroup/LandingImageGroup'
import { LandingCircle } from '../../layers/LandingCircle/LandingCircle'
import {
  getIntroTitleSwitchStart,
  introContentExitBlurDurationMultiplier,
  introPinScrollMultiplier,
  introTimelineDuration,
  introTitleSwitchScrollMultiplier,
} from '../../introSectionTiming'
import { landingScrollTriggers } from '../../scroll/landingScrollTriggers'
import { beginProgrammaticScroll } from '../../scroll/programmaticScroll'

const firstTitleLines = [
  ['Shipping', 'Ideas,'],
  ['Not', 'Just', 'Code.'],
]
const secondTitleLines = [
  ['Build', 'the', 'Future'],
  ['with', 'AI.'],
]
const firstTitleWordCount = firstTitleLines.flat().length
const secondTitleWordCount = secondTitleLines.flat().length
const discoverText = 'DISCOVER'

export function IntroSection({ section }) {
  const sectionRef = useRef(null)
  const scrollPromptRef = useRef(null)
  const introMetaRef = useRef(null)
  const titlePivotRef = useRef(null)
  const visualAnchorRef = useRef(null)

  const handleScrollPromptClick = (event) => {
    event.preventDefault()

    const sectionElement = sectionRef.current

    if (!sectionElement) {
      return
    }

    landingScrollTriggers.refresh()

    const titleSwitchTrigger = landingScrollTriggers.getById('intro-title-switch')
    const fallbackTarget =
      sectionElement.getBoundingClientRect().top +
      window.scrollY +
      Math.round(window.innerHeight * 0.9)
    const target = Math.min(
      (titleSwitchTrigger?.start ?? fallbackTarget) + 1,
      landingScrollTriggers.maxScroll(window),
    )
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    beginProgrammaticScroll()
    window.scrollTo({
      top: target,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    })
  }

  const handleDiscoverClick = (event) => {
    event.preventDefault()

    const workSection = document.getElementById('work')

    if (!workSection) {
      return
    }

    landingScrollTriggers.refresh()

    const maxScroll = Math.max(
      landingScrollTriggers.maxScroll(window),
      document.documentElement.scrollHeight - window.innerHeight,
    )
    const target = Math.min(
      workSection.getBoundingClientRect().top + window.scrollY + 1,
      maxScroll,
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
    const scrollPrompt = scrollPromptRef.current
    const introMeta = introMetaRef.current
    const titlePivot = titlePivotRef.current
    const firstWords = gsap.utils.toArray('[data-title-word="first"]', sectionElement)
    const secondWords = gsap.utils.toArray('[data-title-word="second"]', sectionElement)
    const introMetaLines = gsap.utils.toArray('[data-intro-meta-line]', introMeta)
    const discoverAction = introMeta?.querySelector('[data-intro-discover-action]')
    const discoverLabel = introMeta?.querySelector('[data-intro-discover-label]')
    const discoverLine = introMeta?.querySelector('[data-intro-discover-line]')
    const discoverArrow = introMeta?.querySelector('[data-intro-discover-arrow]')
    const introExitContent = gsap.utils.toArray('[data-intro-exit-content]', sectionElement)
    const introExitAnchor = sectionElement.querySelector('[data-intro-exit-anchor]')

    if (
      !sectionElement ||
      !scrollPrompt ||
      !introMeta ||
      !titlePivot ||
      !discoverAction ||
      !discoverLabel ||
      !discoverLine ||
      !discoverArrow ||
      !introExitAnchor ||
      introExitContent.length === 0 ||
      introMetaLines.length !== 2 ||
      firstWords.length !== firstTitleWordCount ||
      secondWords.length !== secondTitleWordCount
    ) {
      return undefined
    }

    const setTitleWordOrigins = () => {
      const pivotRect = titlePivot.getBoundingClientRect()
      const pivotX = pivotRect.left + pivotRect.width / 2
      const pivotY = pivotRect.top + pivotRect.height / 2

      firstWords.concat(secondWords).forEach((word) => {
        const wordRect = word.getBoundingClientRect()
        gsap.set(word, {
          transformOrigin: `${pivotX - wordRect.left}px ${pivotY - wordRect.top}px`,
        })
      })
    }

    const ctx = gsap.context(() => {
      setTitleWordOrigins()
      landingScrollTriggers.addEventListener('refreshInit', setTitleWordOrigins)
      gsap.set(scrollPrompt, {
        autoAlpha: 1,
        scale: 1,
        transformOrigin: '50% 50%',
      })
      gsap.set(introMeta, {
        autoAlpha: 1,
      })
      gsap.set(introExitContent, {
        filter: 'blur(0px)',
        transformOrigin: '50% 50%',
      })
      gsap.set(introMetaLines, {
        autoAlpha: 0,
        y: 14,
      })
      gsap.set(discoverAction, {
        autoAlpha: 0,
        pointerEvents: 'none',
      })
      gsap.set(discoverLabel, {
        autoAlpha: 0,
        clipPath: 'inset(0 100% 0 0)',
        x: -8,
      })
      gsap.set(discoverLine, {
        scaleX: 0,
        transformOrigin: '0% 50%',
      })
      gsap.set(discoverArrow, {
        autoAlpha: 0,
        y: -12,
      })
      gsap.set(firstWords, {
        x: 0,
        y: 0,
        yPercent: 120,
        rotate: 8,
      })
      gsap.set(secondWords, {
        x: 0,
        y: 0,
        yPercent: 120,
        rotate: 8,
      })

      let activeTitleTimeline
      const hideDiscoverElements = () => {
        gsap.set(discoverLine, { scaleX: 0 })
        gsap.set(discoverAction, {
          autoAlpha: 0,
          pointerEvents: 'none',
        })
        gsap.set(discoverArrow, { autoAlpha: 0, y: -12 })
        gsap.set(discoverLabel, {
          autoAlpha: 0,
          clipPath: 'inset(0 100% 0 0)',
          x: -8,
        })
      }

      const titleSwitchTimeline = gsap.timeline({
        paused: true,
        defaults: {
          ease: 'power2.inOut',
        },
      })

      titleSwitchTimeline
        .to(firstWords, {
          rotate: -9,
          yPercent: -120,
          duration: 0.42,
          stagger: 0.024,
        })
        .to(
          scrollPrompt,
          {
            keyframes: [
              { scale: 1.12, autoAlpha: 1, duration: 0.16, ease: 'power2.out' },
              { scale: 0.36, autoAlpha: 0, duration: 0.34, ease: 'power2.inOut' },
            ],
          },
          0,
        )
        .to(secondWords, {
          x: 0,
          y: 0,
          yPercent: 0,
          rotate: 0,
          duration: 0.42,
          stagger: 0.024,
        })
        .to(
          introMetaLines,
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.34,
            stagger: 0.12,
          },
          '>-0.04',
        )
        .to(
          discoverLine,
          {
            scaleX: 1,
            duration: 0.46,
            ease: 'power2.out',
          },
          '>-0.02',
        )
        .to(
          discoverAction,
          {
            autoAlpha: 1,
            pointerEvents: 'auto',
            duration: 0.01,
          },
          '>',
        )
        .to(
          discoverArrow,
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.28,
            ease: 'power2.out',
          },
          '<',
        )
        .to(
          discoverLabel,
          {
            autoAlpha: 1,
            clipPath: 'inset(0 0% 0 0)',
            x: 0,
            duration: 0.32,
            ease: 'power2.out',
          },
          '<',
        )

      const stopActiveTitleTimeline = () => {
        if (activeTitleTimeline && activeTitleTimeline !== titleSwitchTimeline) {
          activeTitleTimeline.kill()
        }

        titleSwitchTimeline.pause()
      }

      const playTitleSwitch = () => {
        stopActiveTitleTimeline()
        activeTitleTimeline = titleSwitchTimeline.restart()
      }

      const showInitialTitle = () => {
        stopActiveTitleTimeline()
        hideDiscoverElements()
        gsap.set(firstWords, {
          yPercent: 0,
          rotate: 0,
        })
        gsap.set(secondWords, {
          yPercent: 120,
          rotate: 8,
        })
        gsap.set(introMetaLines, {
          autoAlpha: 0,
          y: 14,
        })
        gsap.set(scrollPrompt, {
          autoAlpha: 1,
          scale: 1,
        })
      }

      const showSwitchedTitle = () => {
        stopActiveTitleTimeline()
        gsap.set(firstWords, {
          yPercent: -120,
          rotate: -9,
        })
        gsap.set(secondWords, {
          x: 0,
          y: 0,
          yPercent: 0,
          rotate: 0,
        })
        gsap.set(scrollPrompt, {
          autoAlpha: 0,
          scale: 0.36,
        })
        gsap.set(introMetaLines, {
          autoAlpha: 1,
          y: 0,
        })
        gsap.set(discoverLine, {
          scaleX: 1,
        })
        gsap.set(discoverAction, {
          autoAlpha: 1,
          pointerEvents: 'auto',
        })
        gsap.set(discoverArrow, {
          autoAlpha: 1,
          y: 0,
        })
        gsap.set(discoverLabel, {
          autoAlpha: 1,
          clipPath: 'inset(0 0% 0 0)',
          x: 0,
        })
      }

      const playInitialTitleReveal = () => {
        stopActiveTitleTimeline()

        activeTitleTimeline = gsap.timeline({
          delay: 0.12,
          defaults: {
            ease: 'power2.inOut',
          },
        })

        activeTitleTimeline.to(firstWords, {
          yPercent: 0,
          rotate: 0,
          duration: 0.42,
          stagger: 0.024,
        })
      }

      const playTitleReset = () => {
        stopActiveTitleTimeline()
        hideDiscoverElements()

        activeTitleTimeline = gsap.timeline({
          defaults: {
            ease: 'power2.inOut',
          },
        })

        activeTitleTimeline
          .to(introMetaLines, {
            autoAlpha: 0,
            y: 14,
            duration: 0.24,
            stagger: {
              amount: 0.08,
              from: 'end',
            },
          })
          .to(
            secondWords,
            {
              yPercent: 120,
              rotate: 8,
              duration: 0.42,
              stagger: 0.016,
            },
            '>-0.02',
          )
          .to(
            firstWords,
            {
              yPercent: 0,
              rotate: 0,
              duration: 0.42,
              stagger: 0.016,
            },
            '<0.06',
          )
          .to(
            scrollPrompt,
            {
              autoAlpha: 1,
              scale: 1,
              duration: 0.22,
              ease: 'power2.out',
            },
            '<',
          )
      }

      landingScrollTriggers.create(section.id, {
        id: 'intro-title-switch',
        trigger: sectionElement,
        start: () => `top+=${Math.round(window.innerHeight * introTitleSwitchScrollMultiplier)} top`,
        end: () => `top+=${Math.round(window.innerHeight * introPinScrollMultiplier)} top`,
        invalidateOnRefresh: true,
        onEnter: () => {
          playTitleSwitch()
        },
        onLeaveBack: () => {
          playTitleReset()
        },
      })

      const titleSwitchStart = getIntroTitleSwitchStart(sectionElement, window.innerHeight)

      if (window.scrollY > titleSwitchStart) {
        showSwitchedTitle()
      } else if (window.scrollY < 8) {
        playInitialTitleReveal()
      } else {
        showInitialTitle()
      }

      const timeline = gsap.timeline({
        scrollTrigger: landingScrollTriggers.config(section.id, {
          id: 'intro-title-pin',
          trigger: sectionElement,
          start: 'top top',
          end: `+=${Math.round(introPinScrollMultiplier * 100)}%`,
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        }),
      })

      timeline.to({}, { duration: introTimelineDuration })

      const contentExitTimeline = gsap.timeline({
        scrollTrigger: landingScrollTriggers.config(section.id, {
          id: 'intro-content-exit-blur',
          trigger: introExitAnchor,
          start: () => {
            const pinEnd = landingScrollTriggers.getById('intro-title-pin')?.end ?? 0
            const sectionRect = sectionElement.getBoundingClientRect()
            const anchorRect = introExitAnchor.getBoundingClientRect()
            const anchorCenterY = anchorRect.top - sectionRect.top + anchorRect.height / 2
            const scrollAfterPinUntilAnchorCenter =
              anchorCenterY > window.innerHeight / 2 ? anchorCenterY - window.innerHeight / 2 : 0

            return pinEnd + scrollAfterPinUntilAnchorCenter
          },
          end: (self) => (
            self.start + Math.round(window.innerHeight * introContentExitBlurDurationMultiplier)
          ),
          scrub: true,
          invalidateOnRefresh: true,
        }),
      })

      contentExitTimeline.to(introExitContent, {
        filter: 'blur(12px)',
        ease: 'none',
      })
    }, sectionElement)

    const refreshFrame = requestAnimationFrame(() => {
      landingScrollTriggers.refresh()
    })

    return () => {
      cancelAnimationFrame(refreshFrame)
      landingScrollTriggers.removeEventListener('refreshInit', setTitleWordOrigins)
      ctx.revert()
    }
  }, [])

  return (
    <section
      ref={sectionRef}
      id={section.id}
      className="relative mx-auto grid h-[100svh] max-h-[100svh] w-full max-w-[93.75vw] grid-cols-1 grid-rows-[minmax(150px,34svh)_minmax(0,1fr)] overflow-visible border-b border-[#111]/12 bg-transparent px-5 pt-24 pb-0 sm:px-8 lg:grid-cols-[minmax(360px,0.72fr)_minmax(420px,1fr)] lg:grid-rows-none lg:px-10 lg:pt-26"
    >
      <div className="relative z-30 min-h-0" data-intro-exit-content>
        {section.eyebrow ? (
          <p className="mb-auto mt-2 text-[11px] font-semibold text-[#2984ff] lg:hidden">
            {section.eyebrow}
          </p>
        ) : null}
      </div>

      <h1
        data-intro-exit-anchor
        data-intro-exit-content
        className="absolute bottom-[calc(7svh+30px)] left-0 z-30 h-[2.6em] w-[min(90vw,1500px)] overflow-visible text-[clamp(72px,7.1svw,150px)] font-[300] leading-[1.3] tracking-[0] text-[#111] max-below-desktop:text-[4.14286rem] max-below-desktop:leading-[1.3] max-mobile:text-[2.85714rem] max-mobile:leading-[1.3] sm:w-[min(88vw,1500px)]"
        style={{
          letterSpacing: 0,
          WebkitFontSmoothing: 'antialiased',
        }}
      >
        <span
          ref={titlePivotRef}
          className="pointer-events-none absolute left-[-1.35em] top-1/2 size-1 -translate-y-1/2 rounded-full opacity-0"
          aria-hidden="true"
        />
        <span className="absolute inset-x-0 bottom-0 block" data-title-group="first">
          {firstTitleLines.map((line, lineIndex) => (
            <span
              key={line.join(' ')}
              className="block overflow-clip whitespace-nowrap"
            >
              <span className={`block -py-[0.25em] ${lineIndex === 1 ? 'mt-[-0.375em]' : ''}`}>
                {line.map((word, index) => (
                  <span
                    key={word}
                    data-title-word="first"
                    className="inline-block will-change-transform"
                  >
                    {word}
                    {index < line.length - 1 ? '\u00a0' : ''}
                  </span>
                ))}
              </span>
            </span>
          ))}
        </span>
        <span className="absolute inset-x-0 bottom-0 block" data-title-group="second">
          {secondTitleLines.map((line, lineIndex) => (
            <span
              key={line.join(' ')}
              className="my-[-0.25em] block overflow-clip whitespace-nowrap py-[0.25em]"
            >
              <span className={`block ${lineIndex === 1 ? 'mt-[-0.375em]' : ''}`}>
                {line.map((word, index) => (
                  <span
                    key={word}
                    data-title-word="second"
                    className="inline-block will-change-transform"
                  >
                    {word}
                    {index < line.length - 1 ? '\u00a0' : ''}
                  </span>
                ))}
              </span>
            </span>
          ))}
        </span>
      </h1>

      <div
        ref={visualAnchorRef}
        className="relative z-10 order-first h-full min-h-0 lg:order-none lg:h-[100svh]"
        aria-hidden="true"
      />
      <LandingImageGroup anchorRef={visualAnchorRef} sectionId={section.id} sectionRef={sectionRef} />
      <LandingCircle anchorRef={visualAnchorRef} sectionId={section.id} sectionRef={sectionRef} />

      <motion.a
        data-intro-exit-content
        ref={scrollPromptRef}
        href={`#${section.id}`}
        aria-label="Scroll to title change"
        onClick={handleScrollPromptClick}
        initial="rest"
        whileHover="hover"
        whileFocus="hover"
        className="absolute bottom-[3.125vw] right-0 z-40 grid size-[100px] place-items-center rounded-full bg-transparent text-[10px] font-semibold uppercase tracking-[0.08em] text-[#111] outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-[#111]/45 focus-visible:ring-offset-4 focus-visible:ring-offset-[#f1f1f1]"
      >
        <motion.span
          className="pointer-events-none absolute inset-0 rounded-full border border-[#111]"
          variants={{
            rest: { scale: 1, opacity: 1 },
            hover: { scale: 1.16, opacity: 1 },
          }}
          transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          aria-hidden="true"
        />
        <span className="relative grid size-full place-items-center overflow-hidden rounded-full">
          <motion.span
            className="relative block"
            variants={{
              rest: { y: 0, opacity: 1 },
              hover: { y: 24, opacity: 0 },
            }}
            transition={{ duration: 0.26, ease: [0.4, 0, 0.2, 1] }}
          >
            Scroll
          </motion.span>
          <motion.span
            className="pointer-events-none absolute grid size-8 place-items-center rounded-full"
            variants={{
              rest: { y: -38, opacity: 0 },
              hover: { y: 0, opacity: 1 },
            }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden="true"
          >
            <ArrowDown size={24} strokeWidth={1.8} />
          </motion.span>
        </span>
      </motion.a>

      <div
        data-intro-exit-content
        ref={introMetaRef}
        className="absolute bottom-[3.125vw] right-0 z-30 flex w-full flex-col gap-5 sm:w-[min(34vw,626px)]"
      >
        <div className="intro-tone-contrast max-w-[620px] space-y-1.5 text-[clamp(20px,1.35svw,30px)] leading-[1.1538461538] max-below-desktop:text-[1.2857142857rem] max-below-desktop:leading-[1.1538461538] max-mobile:text-[1.1428571429rem] max-mobile:leading-[1.1538461538]">
          {section.tone.map((line) => (
            <p key={line} data-intro-meta-line>
              {line}
            </p>
          ))}
        </div>

        <div className="flex w-full flex-col gap-2">
          <motion.button
            type="button"
            data-intro-discover-action
            aria-label="Scroll to Work section"
            onClick={handleDiscoverClick}
            initial="rest"
            whileHover="hover"
            whileFocus="hover"
            className="flex cursor-pointer items-center justify-between text-left outline-none focus-visible:ring-2 focus-visible:ring-[#111]/35 focus-visible:ring-offset-4 focus-visible:ring-offset-[#f1f1f1]"
          >
            <span
              data-intro-discover-label
              className="relative block overflow-hidden font-semibold uppercase leading-none tracking-[0.04em] text-[#111]/58"
            >
              <span className="sr-only">{discoverText}</span>
              <span className="flex" aria-hidden="true">
                {discoverText.split('').map((letter, index) => (
                  <motion.span
                    key={`discover-current-${letter}-${index}`}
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
                    key={`discover-next-${letter}-${index}`}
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
              data-intro-discover-arrow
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
          <span data-intro-discover-line className="h-px w-full bg-[#111]/42" />
        </div>
      </div>
    </section>
  )
}
