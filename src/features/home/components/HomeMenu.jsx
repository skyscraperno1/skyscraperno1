import { useEffect, useRef, useState } from 'react'
import { SwimmingLineCanvas } from './SwimmingLineCanvas'

function AnimatedMenuLabel({ label, isAnimating }) {
  return (
    <span className="inline-flex items-center">
      {Array.from(label).map((letter, index) => (
        <span
          key={`${letter}-${index}`}
          className={`inline-block whitespace-pre transition-transform duration-300 ease-out group-hover:translate-x-[4px] ${
            isAnimating ? 'translate-x-[4px]' : ''
          }`}
          style={{ transitionDelay: `${index * 24}ms` }}
        >
          {letter}
        </span>
      ))}
    </span>
  )
}

export function HomeMenu({
  sections,
  activeSection,
  titlePositions = [],
  progressRef,
  onSoundToggle,
}) {
  const [animatingSection, setAnimatingSection] = useState(null)
  const [isSoundLabelVisible, setIsSoundLabelVisible] = useState(false)
  const previousActiveSection = useRef(null)

  useEffect(() => {
    if (!activeSection) {
      previousActiveSection.current = null
      return undefined
    }

    if (previousActiveSection.current === activeSection) {
      return undefined
    }

    previousActiveSection.current = activeSection
    setAnimatingSection(activeSection)

    const timeoutId = window.setTimeout(() => {
      setAnimatingSection(null)
    }, 520)

    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [activeSection])

  const handleSoundToggle = () => {
    const nextValue = !isSoundLabelVisible

    setIsSoundLabelVisible(nextValue)
    onSoundToggle?.(nextValue)
  }

  const titlePositionMap = new Map(
    titlePositions.map((position) => [position.id, position.progress]),
  )

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[124px]">
      <div className="absolute inset-y-0 left-[clamp(20px,5.52vw,106px)] right-[clamp(28px,5.52vw,106px)]">
        <div className="pointer-events-none absolute left-0 right-[126px] top-[50px] z-10 h-px bg-[#111]/16 sm:right-[288px]" />
        <div
          ref={progressRef}
          data-scroll-progress
          className="pointer-events-none absolute left-0 right-[126px] top-[49px] z-20 h-[2px] origin-left scale-x-0 bg-[#111] sm:right-[288px]"
          aria-hidden="true"
        />

        <a
          href="#intro"
          className="pointer-events-auto group absolute left-0 top-[76px] flex h-16 w-[250px] items-start gap-2 text-[13px] font-semibold tracking-[-0.01em] text-[#111]"
          aria-label="Back to top"
        >
          <span className="mt-0.5 grid size-5 place-items-center text-[18px] font-black leading-none transition-transform group-hover:-rotate-12">
            S
          </span>
          <span className="mt-3">Simon Jiang</span>
        </a>

        <nav className="pointer-events-auto absolute left-0 right-[126px] top-[86px] hidden h-10 text-menu font-menu uppercase tracking-[0] text-[#111] sm:right-[288px] md:block">
          {sections.slice(0, 3).map((section, index) => {
            const targetSection = sections[index + 1]
            const isActive = activeSection === targetSection?.id
            const isAnimating = animatingSection === targetSection?.id
            const fallbackProgress = (index + 1) / 4
            const titleProgress =
              titlePositionMap.get(targetSection?.id) ?? fallbackProgress
            const titleAnchor =
              index === 0
                ? 'translateX(0)'
                : index === 1
                  ? 'translateX(-50%)'
                  : 'translateX(-100%)'

            return (
            <a
              key={targetSection?.id ?? section.id}
              href={`#${targetSection?.id ?? section.id}`}
              className={`group absolute top-0 flex items-center pl-4 transition-opacity duration-200 before:absolute before:left-0 before:top-[0.43em] before:size-[0.38em] before:-translate-x-1 before:rounded-full before:bg-current before:opacity-0 before:transition-[opacity,transform] before:duration-300 before:ease-out hover:opacity-100 hover:before:translate-x-0 hover:before:opacity-100 ${
                isActive
                  ? 'opacity-100'
                  : 'opacity-[0.42]'
              } ${
                isAnimating
                  ? 'before:translate-x-0 before:opacity-100'
                  : ''
              }`}
              style={{
                left: `${titleProgress * 100}%`,
                transform: titleAnchor,
              }}
            >
              <AnimatedMenuLabel label={section.nav} isAnimating={isAnimating} />
            </a>
            )
          })}
        </nav>

        <div className="pointer-events-auto absolute right-0 top-[80px] flex items-center gap-[34px]">
          <a
            href="#contact"
            className="relative hidden h-[36px] w-28 items-center justify-center gap-2 rounded-full text-[10px] font-semibold uppercase tracking-[0.04em] text-[#111] before:pointer-events-none before:absolute before:inset-0 before:rounded-full before:border before:border-[#111]/70 before:transition-transform before:duration-500 before:ease-out hover:before:scale-110 sm:flex"
          >
            <span className="size-1.5 rounded-full bg-current" />
            Hello
          </a>
          <button
            type="button"
            aria-label="Toggle sound"
            aria-pressed={isSoundLabelVisible}
            onClick={handleSoundToggle}
            className="relative grid h-[36px] w-[70px] place-items-center rounded-full text-[10px] font-semibold uppercase tracking-[0.04em] text-[#111] before:pointer-events-none before:absolute before:inset-0 before:rounded-full before:border before:border-[#111]/70 before:transition-transform before:duration-500 before:ease-out hover:before:scale-110"
          >
            {isSoundLabelVisible ? 'SOUND' : <SwimmingLineCanvas />}
          </button>
        </div>
      </div>
    </header>
  )
}
