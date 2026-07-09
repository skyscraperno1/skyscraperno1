import { useLayoutEffect, useState } from 'react'
import { landingScrollTriggers } from '../scroll/landingScrollTriggers'

function getVisualMetrics() {
  const viewportWidth = window.innerWidth
  const viewportHeight = window.innerHeight
  const isDesktop = viewportWidth >= 1024
  const isMobile = viewportWidth <= 767
  const width = isMobile
    ? Math.min(viewportWidth * 0.82, 480, viewportHeight * 0.34)
    : viewportWidth * 0.3485
  const bottomOffset = viewportHeight * (isDesktop ? 0.12 : isMobile ? 0.24 : 0.08)
  const leftRatio = isDesktop ? 0.36 : 0.5

  return {
    bottomOffset,
    leftRatio,
    width,
  }
}

export function useAnchoredVisualLayerStyle(anchorRef) {
  const [style, setStyle] = useState(null)

  useLayoutEffect(() => {
    const updateStyle = () => {
      const anchor = anchorRef.current

      if (!anchor) {
        return
      }

      const anchorRect = anchor.getBoundingClientRect()
      const { bottomOffset, leftRatio, width } = getVisualMetrics()
      const anchorDocumentBottom = anchorRect.bottom + window.scrollY
      const nextStyle = {
        height: `${width}px`,
        left: `${anchorRect.left + anchorRect.width * leftRatio - width / 2}px`,
        top: `${anchorDocumentBottom - bottomOffset - width}px`,
        width: `${width}px`,
      }

      setStyle(nextStyle)
    }

    updateStyle()
    landingScrollTriggers.addEventListener('refresh', updateStyle)
    window.addEventListener('resize', updateStyle)

    return () => {
      landingScrollTriggers.removeEventListener('refresh', updateStyle)
      window.removeEventListener('resize', updateStyle)
    }
  }, [anchorRef])

  return style
}
