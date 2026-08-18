import { useCallback, useMemo, useRef, useState } from 'react'
import { HomeMenu } from './features/home/components/HomeMenu'
import { homeSections } from './features/home/homeSections'
import { useHomeScrollTriggers } from './features/home/hooks/useHomeScrollTriggers'
import { ContactSection } from './features/home/sections/ContactSection/ContactSection'
import { IntroSection } from './features/home/sections/IntroSection/IntroSection'
import { ProfileSection } from './features/home/sections/ProfileSection/ProfileSection'
import { WorkSection } from './features/home/sections/WorkSection/WorkSection'

const sectionComponents = {
  intro: IntroSection,
  work: WorkSection,
  profile: ProfileSection,
  contact: ContactSection,
}

function App() {
  const pageRef = useRef(null)
  const navProgressRef = useRef(null)
  const [activeSection, setActiveSection] = useState(null)
  const [menuTitlePositions, setMenuTitlePositions] = useState([])

  const handleActiveSectionChange = useCallback((sectionId) => {
    setActiveSection((currentSectionId) =>
      currentSectionId === sectionId ? currentSectionId : sectionId,
    )
  }, [])

  const handleMenuTitlePositionsChange = useCallback((positions) => {
    setMenuTitlePositions((currentPositions) => {
      const hasSamePositions =
        currentPositions.length === positions.length &&
        currentPositions.every((position, index) => (
          position.id === positions[index]?.id &&
          Math.abs(position.progress - positions[index].progress) < 0.001
        ))

      return hasSamePositions ? currentPositions : positions
    })
  }, [])

  useHomeScrollTriggers({
    rootRef: pageRef,
    progressRef: navProgressRef,
    sections: homeSections,
    onActiveSectionChange: handleActiveSectionChange,
    onMenuTitlePositionsChange: handleMenuTitlePositionsChange,
  })

  const sectionIndex = useMemo(
    () => homeSections.findIndex((section) => section.id === activeSection),
    [activeSection],
  )

  return (
    <main ref={pageRef} className="relative z-20 min-h-screen bg-transparent text-[#111]">
      <HomeMenu
        sections={homeSections}
        activeSection={activeSection}
        titlePositions={menuTitlePositions}
        progressRef={navProgressRef}
      />

      <div className="w-full">
        {homeSections.map((section, index) => {
          const HomeSection = sectionComponents[section.id]
          return <HomeSection key={section.id} section={section} index={index} />
        })}
      </div>

      <div className="fixed bottom-5 right-5 hidden items-center gap-2 rounded-full border border-[#111]/12 bg-[#f1f1f1]/80 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#111]/56 backdrop-blur-xl md:flex">
        <span>{String(Math.max(sectionIndex + 1, 1)).padStart(2, '0')}</span>
        <span className="h-px w-8 bg-[#111]/24" />
        <span>{String(homeSections.length).padStart(2, '0')}</span>
      </div>
    </main>
  )
}

export default App
