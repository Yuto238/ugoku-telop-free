import { useEffect, useRef } from 'react'
import { renderFrame } from './mp4Renderer'

export default function CanvasPreview({
  text,
  animation,
  fontFamily,
  textDirection = 'horizontal',
  textScaleX = 1,
  textScaleY = 1,
  textColor,
  variant = 'studio',
  className = '',
  width = 540,
  height = 960,
}) {
  const canvasRef = useRef(null)
  const rafRef = useRef(null)
  const startRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const DURATION = 3

    const loop = (timestamp) => {
      if (!startRef.current) startRef.current = timestamp
      const elapsed = (timestamp - startRef.current) / 1000
      const time = elapsed % DURATION

      renderFrame(ctx, {
        text: text.trim() || '一味違うリールに',
        animation,
        fontFamily,
        textDirection,
        textScaleX,
        textScaleY,
        textColor,
        variant,
        time,
        width,
        height,
        background: className.includes('green') ? 'green' : 'dark',
      })

      rafRef.current = requestAnimationFrame(loop)
    }

    // reset on animation/text change
    startRef.current = null
    rafRef.current = requestAnimationFrame(loop)

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [text, animation, fontFamily, textDirection, textScaleX, textScaleY, textColor, variant, className, width, height])

  return (
    <canvas
      className={className}
      ref={canvasRef}
      width={width}
      height={height}
      style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 'inherit' }}
    />
  )
}
