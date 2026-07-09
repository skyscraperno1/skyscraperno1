import { useEffect, useRef } from 'react'

export function SwimmingLineCanvas() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) {
      return undefined
    }

    const context = canvas.getContext('2d')
    let animationFrameId = 0
    let resizeObserver

    const drawSpline = (points) => {
      context.moveTo(points[0][0], points[0][1])

      for (let index = 0; index < points.length - 1; index += 1) {
        const previous = points[Math.max(0, index - 1)]
        const current = points[index]
        const next = points[index + 1]
        const afterNext = points[Math.min(points.length - 1, index + 2)]
        const cp1 = [
          current[0] + (next[0] - previous[0]) / 6,
          current[1] + (next[1] - previous[1]) / 6,
        ]
        const cp2 = [
          next[0] - (afterNext[0] - current[0]) / 6,
          next[1] - (afterNext[1] - current[1]) / 6,
        ]

        context.bezierCurveTo(cp1[0], cp1[1], cp2[0], cp2[1], next[0], next[1])
      }
    }

    const setCanvasSize = () => {
      const { width, height } = canvas.getBoundingClientRect()
      const pixelRatio = window.devicePixelRatio || 1

      canvas.width = Math.max(1, Math.round(width * pixelRatio))
      canvas.height = Math.max(1, Math.round(height * pixelRatio))
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
    }

    const drawSwimmingLine = (time) => {
      const { width, height } = canvas.getBoundingClientRect()
      const computedStyle = window.getComputedStyle(canvas)
      const strokeColor = computedStyle.color
      const lineLength = Math.max(30, width)
      const startX = (width - lineLength) / 2
      const centerY = height * 0.5
      const phase = time * 0.007
      const pointCount = 12
      const points = Array.from({ length: pointCount }, (_, index) => {
        const progress = index / (pointCount - 1)
        const taper = 0.62
        const wave = Math.sin(progress * Math.PI * 1.45 + phase)
        const yOffset = wave < 0
          ? wave * 7.4 * taper
          : wave * 3.8 * taper

        return [
          startX + lineLength * progress,
          centerY + yOffset,
        ]
      })

      context.clearRect(0, 0, width, height)
      context.lineWidth = 1
      context.lineCap = 'round'
      context.lineJoin = 'round'
      context.strokeStyle = strokeColor

      context.beginPath()
      drawSpline(points)
      context.stroke()
      context.closePath()

      animationFrameId = window.requestAnimationFrame(drawSwimmingLine)
    }

    setCanvasSize()
    resizeObserver = new ResizeObserver(setCanvasSize)
    resizeObserver.observe(canvas)
    animationFrameId = window.requestAnimationFrame(drawSwimmingLine)

    return () => {
      window.cancelAnimationFrame(animationFrameId)
      resizeObserver?.disconnect()
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="block size-[30px] text-current"
      aria-hidden="true"
    />
  )
}
