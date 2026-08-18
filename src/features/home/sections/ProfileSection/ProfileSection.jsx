
import { useLayoutEffect, useRef } from 'react'
import { gsap } from '@/lib/gsap'
import { landingScrollTriggers } from '../../scroll/landingScrollTriggers'

export function ProfileSection({ section }) {
  const sectionRef = useRef(null)
  const copyRef = useRef(null)
  const words = section.tone.split(' ')

  useLayoutEffect(() => {
    const sectionElement = sectionRef.current
    const wordElements = gsap.utils.toArray('[data-profile-word]', copyRef.current)
    if (!sectionElement || !wordElements.length) return undefined

    const ctx = gsap.context(() => {
      gsap.set(wordElements, { autoAlpha: 0, y: 22, filter: 'blur(10px)' })
      gsap.to(wordElements, {
        autoAlpha: 1,
        y: 0,
        filter: 'blur(0px)',
        stagger: 0.08,
        ease: 'none',
        scrollTrigger: landingScrollTriggers.config(section.id, {
          id: 'profile-copy-word-reveal',
          trigger: sectionElement,
          start: 'top 82%',
          end: 'top 12%',
          scrub: true,
          invalidateOnRefresh: true,
        }),
      })
    }, sectionElement)

    const refreshFrame = requestAnimationFrame(() => landingScrollTriggers.refresh())
    return () => {
      cancelAnimationFrame(refreshFrame)
      ctx.revert()
    }
  }, [section.id])

  return (
    <section ref={sectionRef} id={section.id} className="relative flex h-screen min-h-screen w-full items-end justify-end overflow-hidden border-b border-[#111]/12 px-5 py-[3.125vw] sm:px-8 lg:px-10">
      <p ref={copyRef} className="relative z-30 w-full max-w-[min(48vw,820px)] text-[clamp(40px,calc(2.4svh + 1.75svw),85px)] font-[300] leading-none tracking-[0] text-[#111] max-below-desktop:text-[2.57143rem] max-below-desktop:leading-[1.11111] max-mobile:max-w-[88vw]">
        {words.map((word, index) => (
          <span key={`${word}-${index}`} data-profile-word className="inline-block">
            {word}{index < words.length - 1 ? '\u00a0' : ''}
          </span>
        ))}
      </p>
    </section>
  )
}
