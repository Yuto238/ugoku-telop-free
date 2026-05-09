import { FFmpeg } from '@ffmpeg/ffmpeg'

let ffmpegInstance = null

export async function getFFmpeg() {
  if (ffmpegInstance) return ffmpegInstance
  const ffmpeg = new FFmpeg()
  await ffmpeg.load({
    coreURL: 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm/ffmpeg-core.js',
    wasmURL: 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm/ffmpeg-core.wasm',
  })
  ffmpegInstance = ffmpeg
  return ffmpeg
}

// ---- easing ----
export function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3)
}
export function easeOutBack(t) {
  const c1 = 1.70158
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2)
}

export function clamp01(v) {
  return Math.max(0, Math.min(1, v))
}

export function createTextFill(ctx, textColor, {
  width = 1080,
  height = 1920,
  textWidth = 360,
  fontSize = 64,
} = {}) {
  if (!textColor || textColor.type === 'solid') {
    return textColor?.color || '#ffffff'
  }

  if (textColor.type === 'gradient') {
    if (textColor.id === 'white-cyan-shine') {
      const gradient = ctx.createLinearGradient(
        -textWidth / 2,
        -fontSize / 2,
        textWidth / 2,
        fontSize / 2,
      )
      gradient.addColorStop(0.0, '#ffffff')
      gradient.addColorStop(0.25, '#eafaff')
      gradient.addColorStop(0.5, '#bfe9ff')
      gradient.addColorStop(0.72, '#ffe7f5')
      gradient.addColorStop(1.0, '#ffffff')
      return gradient
    }

    const gradient = ctx.createLinearGradient(
      -textWidth / 2,
      -fontSize / 2,
      textWidth / 2,
      fontSize / 2,
    )
    const colors = textColor.colors || ['#ffffff', '#f97316']

    colors.forEach((color, index) => {
      gradient.addColorStop(index / Math.max(colors.length - 1, 1), color)
    })

    return gradient
  }

  return '#ffffff'
}

function getMaxLineWidth(ctx, text) {
  const lines = String(text).split('\n')
  return Math.max(...lines.map((line) => ctx.measureText(line || ' ').width))
}

// ---- helpers ----
export function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

export function fitFontSize(
  ctx,
  text,
  maxWidth,
  maxSize,
  minSize = 24,
  fontFamily = 'Zen Maru Gothic',
) {
  let size = maxSize
  ctx.font = `900 ${size}px "${fontFamily}", system-ui, sans-serif`
  const measureMaxLine = () => {
    const lines = String(text).split('\n')
    return Math.max(...lines.map((line) => ctx.measureText(line || ' ').width))
  }
  while (measureMaxLine() > maxWidth && size > minSize) {
    size -= 2
    ctx.font = `900 ${size}px "${fontFamily}", system-ui, sans-serif`
  }
  return size
}

export function fitVerticalFontSize({
  charCount,
  width,
  height,
  maxSize,
  minSize = 24,
  textScaleX = 1,
  textScaleY = 1,
}) {
  let size = maxSize
  while (size > minSize) {
    const hNeed = charCount * size * 1.08 * textScaleY
    const wNeed = size * textScaleX
    if (hNeed <= height * 0.78 && wNeed <= width * 0.8) break
    size -= 2
  }
  return size
}

export function drawVerticalText(ctx, text, options) {
  const {
    fontSize,
    fontFamily,
    fill = 'white',
    stroke = 'rgba(0,0,0,0.45)',
    lineWidth = Math.max(2, fontSize * 0.06),
  } = options

  const lines = String(text).split('\n')
  const colSpacing = fontSize * 1.18
  const totalCols = lines.length
  const totalColsWidth = (totalCols - 1) * colSpacing
  const startX = -totalColsWidth / 2
  const smallKana = 'ゃゅょっぁぃぅぇぉャュョッァィゥェォ'

  ctx.font = `900 ${fontSize}px "${fontFamily}", system-ui, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.lineWidth = lineWidth

  lines.forEach((line, colIndex) => {
    const chars = [...line]
    const spacing = fontSize * 1.08
    const totalHeight = (chars.length - 1) * spacing
    const startY = -totalHeight / 2
    const colX = startX + colIndex * colSpacing

    chars.forEach((raw, index) => {
      const char = raw === 'ー' ? '｜' : raw
      const y = startY + index * spacing
      const isSmall = smallKana.includes(char)
      const dx = isSmall ? fontSize * 0.1 : 0
      const dy = isSmall ? -fontSize * 0.06 : 0

      ctx.strokeStyle = stroke
      ctx.fillStyle = fill
      ctx.strokeText(char, colX + dx, y + dy)
      ctx.fillText(char, colX + dx, y + dy)
    })
  })
}

function drawTextBlock(ctx, {
  text,
  textDirection,
  fontFamily,
  fontSize,
  isHero = false,
  textColor,
  canvasWidth = 1080,
  canvasHeight = 1920,
}) {
  ctx.font = `900 ${fontSize}px "${fontFamily}", system-ui, sans-serif`
  const lines = String(text).split('\n')
  const maxLineWidth = getMaxLineWidth(ctx, text)
  const verticalBlockWidth = Math.max(fontSize, lines.length * fontSize * 1.18)
  const fill = createTextFill(ctx, textColor, {
    width: canvasWidth,
    height: canvasHeight,
    textWidth: textDirection === 'vertical' ? verticalBlockWidth : maxLineWidth,
    fontSize,
  })
  const strokeWidth = isHero ? Math.max(6, Math.floor(fontSize * 0.09)) : Math.max(5, Math.floor(fontSize * 0.07))
  const strokeColor = isHero ? 'rgba(0,0,0,0.62)' : 'rgba(0,0,0,0.45)'

  if (textDirection === 'vertical') {
    drawVerticalText(ctx, text, {
      fontSize,
      fontFamily,
      fill,
      lineWidth: strokeWidth,
      stroke: strokeColor,
    })
    return
  }

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.lineWidth = strokeWidth
  ctx.strokeStyle = strokeColor
  ctx.fillStyle = fill
  const lineHeight = fontSize * 1.2
  const totalHeight = (lines.length - 1) * lineHeight
  const startY = -totalHeight / 2
  lines.forEach((line, i) => {
    const y = startY + i * lineHeight
    ctx.strokeText(line || ' ', 0, y)
    ctx.fillText(line || ' ', 0, y)
  })
}

function drawAnimatedBlock(ctx, {
  text,
  textDirection,
  fontFamily,
  fontSize,
  x,
  y,
  scaleX = 1,
  scaleY = 1,
  isHero = false,
  textColor,
  canvasWidth = 1080,
  canvasHeight = 1920,
}) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scaleX, scaleY)
  drawTextBlock(ctx, {
    text,
    textDirection,
    fontFamily,
    fontSize,
    isHero,
    textColor,
    canvasWidth,
    canvasHeight,
  })
  ctx.restore()
}

// ---- per-frame renderer ----
export function renderFrame(ctx, {
  text,
  animation,
  fontFamily = 'Zen Maru Gothic',
  textDirection = 'horizontal',
  textScaleX = 1,
  textScaleY = 1,
  textColor,
  variant = 'studio',
  time,
  width,
  height,
  background,
}) {
  const isHero = variant === 'hero'

  // background
  if (background === 'dark') {
    const grad = ctx.createLinearGradient(0, 0, width, height)
    grad.addColorStop(0, '#111827')
    grad.addColorStop(0.45, '#4338ca')
    grad.addColorStop(1, '#ec4899')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, width, height)
    ctx.fillStyle = 'rgba(0,0,0,0.22)'
    ctx.fillRect(0, 0, width, height)
  } else {
    ctx.fillStyle = '#00ff00'
    ctx.fillRect(0, 0, width, height)
  }

  const cx = width / 2
  const cy = isHero ? height * 0.53 : height / 2
  const safeText = text?.trim() || '一味違うリールに'
  const safeTextWidth = (isHero ? width * 0.72 : width * 0.86) / Math.max(1, textScaleX)
  const safeTextHeight = isHero ? height * 0.62 : height * 0.78
  const baseFromWidth = Math.round(width * (isHero ? 0.078 : 0.088))
  const maxFontSize = isHero ? 84 : 120
  const baseFontSize = Math.min(maxFontSize, baseFromWidth)

  const effectiveFontFamily = fontFamily || 'Zen Maru Gothic'

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  const fontSize = textDirection === 'vertical'
    ? fitVerticalFontSize({
      charCount: [...safeText].length,
      width: isHero ? width * 0.72 : width * 0.8,
      height: safeTextHeight,
      maxSize: baseFontSize,
      minSize: 24,
      textScaleX,
      textScaleY,
    })
    : fitFontSize(ctx, safeText, safeTextWidth, baseFontSize, 24, effectiveFontFamily)

  ctx.font = `900 ${fontSize}px "${effectiveFontFamily}", system-ui, sans-serif`

  // duration segments: appear at 0.2s, hold until 2.6s, fade out
  const totalDur = 3
  const inEnd = 0.55
  const holdEnd = 2.5
  const outEnd = totalDur

  // normalised progress within each phase [0,1]
  const tIn = Math.min(1, Math.max(0, time / inEnd))
  const tOut = time > holdEnd ? Math.min(1, (time - holdEnd) / (outEnd - holdEnd)) : 0
  const visible = time < outEnd

  if (!visible) return

  const globalAlpha = tOut > 0 ? 1 - easeOutCubic(tOut) : 1
  ctx.save()
  ctx.globalAlpha = globalAlpha

  const drawBlock = (options) => {
    drawAnimatedBlock(ctx, {
      textDirection,
      fontFamily: effectiveFontFamily,
      fontSize,
      textColor,
      canvasWidth: width,
      canvasHeight: height,
      ...options,
    })
  }

  switch (animation) {
    case 'pop-in': {
      const p = easeOutBack(tIn)
      ctx.globalAlpha *= tIn < 1 ? tIn : 1
      ctx.shadowColor = 'rgba(0,0,0,0.4)'
      ctx.shadowBlur = isHero ? 12 : 10
      const scale = isHero ? 0.68 + p * 0.32 : 0.6 + p * 0.4
      drawBlock({
        text: safeText,
        textDirection,
        fontFamily: effectiveFontFamily,
        fontSize,
        x: cx,
        y: cy,
        scaleX: scale * textScaleX,
        scaleY: scale * textScaleY,
        isHero,
      })
      break
    }

    case 'fade-in': {
      const intro = clamp01(time / 0.4)
      const outro = time > holdEnd ? 1 - clamp01((time - holdEnd) / (outEnd - holdEnd)) : 1
      ctx.globalAlpha *= intro * outro
      ctx.shadowColor = 'rgba(0,0,0,0.32)'
      ctx.shadowBlur = isHero ? 10 : 8
      drawBlock({
        text: safeText,
        textDirection,
        fontFamily: effectiveFontFamily,
        fontSize,
        x: cx,
        y: cy,
        scaleX: textScaleX,
        scaleY: textScaleY,
        isHero,
      })
      break
    }

    case 'fade-up': {
      const p = easeOutCubic(tIn)
      const offsetY = (1 - p) * (isHero ? 38 : 70)
      ctx.globalAlpha *= p
      ctx.shadowColor = 'rgba(0,0,0,0.35)'
      ctx.shadowBlur = isHero ? 12 : 10
      drawBlock({
        text: safeText,
        textDirection,
        fontFamily: effectiveFontFamily,
        fontSize,
        x: cx,
        y: cy + offsetY,
        scaleX: textScaleX,
        scaleY: textScaleY,
        isHero,
      })
      break
    }

    case 'slide-up': {
      const intro = clamp01(time / 0.32)
      const active = intro * (time > holdEnd ? 1 - clamp01((time - holdEnd) / (outEnd - holdEnd)) : 1)
      const moveY = (1 - easeOutCubic(intro)) * (isHero ? 32 : 58)
      ctx.globalAlpha *= active
      ctx.shadowColor = 'rgba(0,0,0,0.35)'
      ctx.shadowBlur = isHero ? 11 : 9
      drawBlock({
        text: safeText,
        textDirection,
        fontFamily: effectiveFontFamily,
        fontSize,
        x: cx,
        y: cy + moveY,
        scaleX: textScaleX,
        scaleY: textScaleY,
        isHero,
      })
      break
    }

    case 'stretch-in': {
      const p = easeOutCubic(tIn)
      ctx.globalAlpha *= p
      ctx.shadowColor = 'rgba(0,0,0,0.3)'
      ctx.shadowBlur = isHero ? 12 : 10
      const stretchScale = isHero ? (0.45 + p * 0.55) : (0.2 + p * 0.8)
      drawBlock({
        text: safeText,
        textDirection,
        fontFamily: effectiveFontFamily,
        fontSize,
        x: cx,
        y: cy,
        scaleX: stretchScale * textScaleX,
        scaleY: textScaleY,
        isHero,
      })
      break
    }

    case 'scale-in': {
      const intro = clamp01(time / 0.34)
      const e = easeOutCubic(intro)
      const scale = 0.65 + 0.35 * e
      const active = intro * (time > holdEnd ? 1 - clamp01((time - holdEnd) / (outEnd - holdEnd)) : 1)
      ctx.globalAlpha *= active
      ctx.shadowColor = 'rgba(0,0,0,0.35)'
      ctx.shadowBlur = isHero ? 11 : 9
      drawBlock({
        text: safeText,
        x: cx,
        y: cy,
        scaleX: scale * textScaleX,
        scaleY: scale * textScaleY,
        isHero,
      })
      break
    }

    case 'neon-flicker': {
      // flicker pattern at specific times
      const flickerOff = (time > 0.08 && time < 0.11) || (time > 0.14 && time < 0.16)
      const alpha = flickerOff ? 0.3 : 1
      ctx.globalAlpha *= alpha * (tIn < 0.3 ? tIn / 0.3 : 1)
      ctx.fillStyle = '#e0f2fe'
      ctx.shadowColor = '#38bdf8'
      ctx.shadowBlur = isHero ? 20 : 28
      drawBlock({
        text: safeText,
        textDirection,
        fontFamily: effectiveFontFamily,
        fontSize,
        x: cx,
        y: cy,
        scaleX: textScaleX,
        scaleY: textScaleY,
        isHero,
      })
      ctx.shadowBlur = isHero ? 36 : 54
      drawBlock({
        text: safeText,
        textDirection,
        fontFamily: effectiveFontFamily,
        fontSize,
        x: cx,
        y: cy,
        scaleX: textScaleX,
        scaleY: textScaleY,
        isHero,
      })
      break
    }

    case 'glow-in': {
      const intro = clamp01(time / 0.42)
      const active = intro * (time > holdEnd ? 1 - clamp01((time - holdEnd) / (outEnd - holdEnd)) : 1)
      const glowPulse = 1 - Math.abs(clamp01(time / 0.8) - 0.5) * 2
      ctx.globalAlpha *= active
      ctx.shadowColor = '#7dd3fc'
      ctx.shadowBlur = (isHero ? 14 : 12) + 26 * glowPulse
      drawBlock({
        text: safeText,
        textDirection,
        fontFamily: effectiveFontFamily,
        fontSize,
        x: cx,
        y: cy,
        scaleX: textScaleX,
        scaleY: textScaleY,
        isHero,
      })
      break
    }

    case 'shake-accent': {
      const p = easeOutCubic(tIn)
      ctx.globalAlpha *= p
      const shakeT = time - 0.4
      let offsetX = 0
      const shakeAmount = isHero ? 7 : 13
      if (shakeT > 0 && shakeT < 0.06) offsetX = -shakeAmount
      else if (shakeT >= 0.06 && shakeT < 0.12) offsetX = shakeAmount
      else if (shakeT >= 0.12 && shakeT < 0.18) offsetX = -Math.round(shakeAmount * 0.6)
      else if (shakeT >= 0.18 && shakeT < 0.24) offsetX = Math.round(shakeAmount * 0.6)
      ctx.shadowColor = 'rgba(0,0,0,0.3)'
      ctx.shadowBlur = isHero ? 12 : 10
      drawBlock({
        text: safeText,
        textDirection,
        fontFamily: effectiveFontFamily,
        fontSize,
        x: cx + offsetX,
        y: cy,
        scaleX: textScaleX,
        scaleY: textScaleY,
        isHero,
      })
      break
    }

    case 'huge-impact': {
      const p = easeOutBack(tIn)
      ctx.globalAlpha *= tIn < 1 ? tIn : 1
      ctx.shadowColor = 'rgba(0,0,0,0.5)'
      ctx.shadowBlur = isHero ? 14 : 20
      const maxScale = isHero ? 1.08 : 1.18
      const startScale = isHero ? 0.74 : 0.55
      const scale = startScale + p * (maxScale - startScale)
      drawBlock({
        text: safeText,
        x: cx,
        y: cy,
        scaleX: scale * textScaleX,
        scaleY: scale * textScaleY,
        isHero,
      })
      break
    }

    case 'label-reveal': {
      const bgP = easeOutCubic(Math.min(1, tIn * 2))
      const textP = easeOutCubic(Math.max(0, (tIn - 0.35) / 0.65))
      const chars = [...safeText]
      const paddingX = fontSize * 0.42
      const paddingY = fontSize * 0.38
      const textW = ctx.measureText(safeText).width * textScaleX
      const verticalH = chars.length * fontSize * 1.08 * textScaleY
      const boxW = textDirection === 'vertical'
        ? (fontSize * textScaleX) + paddingX * 2
        : textW + paddingX * 2
      const boxH = textDirection === 'vertical'
        ? verticalH + paddingY * 2
        : (fontSize * 1.55 * textScaleY) + paddingY
      const boxX = cx - boxW / 2
      const boxY = cy - boxH / 2
      // draw label bg
      ctx.save()
      ctx.translate(cx, cy)
      ctx.scale(textDirection === 'vertical' ? 1 : bgP, textDirection === 'vertical' ? bgP : 1)
      ctx.translate(-cx, -cy)
      const grad = ctx.createLinearGradient(boxX, 0, boxX + boxW, 0)
      grad.addColorStop(0, '#111827')
      grad.addColorStop(1, '#6366f1')
      ctx.fillStyle = grad
      drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 18)
      ctx.fill()
      ctx.restore()
      // draw text
      ctx.globalAlpha *= textP
      ctx.shadowColor = 'rgba(0,0,0,0.3)'
      ctx.shadowBlur = isHero ? 12 : 8
      drawBlock({
        text: safeText,
        textDirection,
        fontFamily: effectiveFontFamily,
        fontSize,
        x: cx,
        y: cy,
        scaleX: textScaleX,
        scaleY: textScaleY,
        isHero,
      })
      break
    }

    case 'letter-drop': {
      const letters = [...safeText]
      const letterDelay = 0.045
      ctx.font = `900 ${fontSize}px "${effectiveFontFamily}", system-ui, sans-serif`
      const totalWidth = ctx.measureText(safeText).width
      const totalHeight = (letters.length - 1) * fontSize * 1.08
      let xCursor = -totalWidth / 2
      letters.forEach((rawChar, i) => {
        const drawChar = textDirection === 'vertical' && rawChar === 'ー' ? '｜' : rawChar
        const charW = ctx.measureText(drawChar).width
        const charDelay = i * letterDelay
        const charT = Math.max(0, Math.min(1, (tIn - charDelay / inEnd) / (1 - charDelay / inEnd)))
        const p = easeOutBack(charT)
        const dropOffset = (1 - p) * (isHero ? -42 : -70)
        ctx.globalAlpha = globalAlpha * charT
        ctx.shadowColor = 'rgba(0,0,0,0.3)'
        ctx.shadowBlur = isHero ? 11 : 8
        if (textDirection === 'vertical') {
          drawBlock({
            text: drawChar === ' ' ? '\u00A0' : drawChar,
            textDirection: 'horizontal',
            fontFamily: effectiveFontFamily,
            fontSize,
            x: cx,
            y: cy - totalHeight / 2 + i * fontSize * 1.08 + dropOffset,
            scaleX: textScaleX,
            scaleY: textScaleY,
            isHero,
          })
        } else {
          drawBlock({
            text: drawChar === ' ' ? '\u00A0' : drawChar,
            textDirection: 'horizontal',
            fontFamily: effectiveFontFamily,
            fontSize,
            x: cx + xCursor + charW / 2,
            y: cy + dropOffset,
            scaleX: textScaleX,
            scaleY: textScaleY,
            isHero,
          })
          xCursor += charW
        }
      })
      break
    }

    case 'vlog-mincho': {
      const p = easeOutCubic(tIn)
      const offsetY = (1 - p) * (isHero ? 14 : 20)
      ctx.globalAlpha *= p
      ctx.shadowColor = 'rgba(0,0,0,0.4)'
      ctx.shadowBlur = isHero ? 12 : 16
      drawBlock({
        text: safeText,
        textDirection,
        fontFamily: effectiveFontFamily,
        fontSize,
        x: cx,
        y: cy + offsetY,
        scaleX: textScaleX,
        scaleY: textScaleY,
        isHero,
      })
      break
    }

    case 'typewriter': {
      const chars = [...safeText]
      const totalChars = chars.length
      const visibleCount = Math.floor(clamp01(time / 0.65) * totalChars)
      const partial = chars.slice(0, visibleCount).join('')
      ctx.shadowColor = 'rgba(0,0,0,0.3)'
      ctx.shadowBlur = isHero ? 11 : 8
      drawBlock({
        text: partial,
        textDirection,
        fontFamily: effectiveFontFamily,
        fontSize,
        x: cx,
        y: cy,
        scaleX: textScaleX,
        scaleY: textScaleY,
        isHero,
      })
      // cursor
      const cursorVisible = Math.floor(time / 0.5) % 2 === 0
      if (cursorVisible) {
        if (textDirection === 'vertical') {
          const partialH = [...partial].length * fontSize * 1.08 * textScaleY
          ctx.fillRect(cx - 2, cy - partialH / 2 + partialH + 4, 4, Math.max(8, fontSize * 0.6))
        } else {
          const partialW = ctx.measureText(partial).width * textScaleX
          ctx.fillRect(cx + partialW / 2 + 4, cy - (fontSize * textScaleY) / 2, 4, fontSize * textScaleY)
        }
      }
      break
    }

    case 'shuffle-text': {
      const randomChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&!?'
      const chars = [...safeText]
      const progress = clamp01(time / 0.75)
      const fixedCount = Math.floor(chars.length * progress)
      const tick = Math.floor(time * 20)
      const display = chars.map((char, index) => {
        if (char === '\n') return '\n'
        if (index < fixedCount) return char
        return randomChars[(index + tick) % randomChars.length]
      }).join('')

      const active = progress * (time > holdEnd ? 1 - clamp01((time - holdEnd) / (outEnd - holdEnd)) : 1)
      ctx.globalAlpha *= active
      ctx.shadowColor = 'rgba(56,189,248,0.48)'
      ctx.shadowBlur = isHero ? 14 : 10
      drawBlock({
        text: display,
        textDirection,
        fontFamily: effectiveFontFamily,
        fontSize,
        x: cx,
        y: cy,
        scaleX: textScaleX,
        scaleY: textScaleY,
        isHero,
      })
      break
    }

    case 'slide-cut': {
      const p = easeOutCubic(tIn)
      const offsetX = (1 - p) * (isHero ? -62 : -100)
      ctx.save()
      ctx.globalAlpha *= p
      ctx.shadowColor = 'rgba(0,0,0,0.3)'
      ctx.shadowBlur = isHero ? 12 : 10
      drawBlock({
        text: safeText,
        textDirection,
        fontFamily: effectiveFontFamily,
        fontSize,
        x: cx + offsetX,
        y: cy,
        scaleX: textScaleX,
        scaleY: textScaleY,
        isHero,
      })
      ctx.restore()
      break
    }

    case 'soft-blur': {
      // canvas filter blur approximation via alpha fade
      const p = easeOutCubic(tIn)
      ctx.globalAlpha *= p
      // draw multiple offset layers for blur effect
      const blurAmount = (1 - p) * (isHero ? 9 : 12)
      if (blurAmount > 0.5) {
        ctx.filter = `blur(${blurAmount}px)`
      }
      ctx.shadowColor = 'rgba(0,0,0,0.2)'
      ctx.shadowBlur = isHero ? 12 : 10
      const offsetY2 = (1 - p) * (isHero ? 16 : 24)
      drawBlock({
        text: safeText,
        textDirection,
        fontFamily: effectiveFontFamily,
        fontSize,
        x: cx,
        y: cy + offsetY2,
        scaleX: textScaleX,
        scaleY: textScaleY,
        isHero,
      })
      ctx.filter = 'none'
      break
    }

    case 'blur-in': {
      const intro = clamp01(time / 0.4)
      const active = intro * (time > holdEnd ? 1 - clamp01((time - holdEnd) / (outEnd - holdEnd)) : 1)
      const blur = (1 - intro) * 16
      ctx.globalAlpha *= active
      if (blur > 0.4) {
        ctx.filter = `blur(${blur}px)`
      }
      ctx.shadowColor = 'rgba(0,0,0,0.22)'
      ctx.shadowBlur = isHero ? 10 : 8
      drawBlock({
        text: safeText,
        textDirection,
        fontFamily: effectiveFontFamily,
        fontSize,
        x: cx,
        y: cy,
        scaleX: textScaleX,
        scaleY: textScaleY,
        isHero,
      })
      ctx.filter = 'none'
      break
    }

    case 'bounce': {
      const intro = clamp01(time / 0.42)
      const e = easeOutBack(intro)
      const scale = 0.75 + 0.25 * e
      const active = intro * (time > holdEnd ? 1 - clamp01((time - holdEnd) / (outEnd - holdEnd)) : 1)
      const yBounce = Math.sin(intro * Math.PI * 2) * (isHero ? 5 : 8) * (1 - intro)
      ctx.globalAlpha *= active
      ctx.shadowColor = 'rgba(0,0,0,0.34)'
      ctx.shadowBlur = isHero ? 11 : 9
      drawBlock({
        text: safeText,
        textDirection,
        fontFamily: effectiveFontFamily,
        fontSize,
        x: cx,
        y: cy + yBounce,
        scaleX: scale * textScaleX,
        scaleY: scale * textScaleY,
        isHero,
      })
      break
    }

    default: {
      const p = easeOutCubic(tIn)
      ctx.globalAlpha *= p
      ctx.shadowColor = 'rgba(0,0,0,0.3)'
      ctx.shadowBlur = isHero ? 12 : 10
      drawBlock({
        text: safeText,
        textDirection,
        fontFamily: effectiveFontFamily,
        fontSize,
        x: cx,
        y: cy,
        scaleX: textScaleX,
        scaleY: textScaleY,
        isHero,
      })
      break
    }
  }

  ctx.restore()
}

// ---- main MP4 generator ----
export async function generateMp4({
  text,
  animation,
  fontFamily = 'Zen Maru Gothic',
  textDirection = 'horizontal',
  textScaleX = 1,
  textScaleY = 1,
  textColor = { id: 'white', type: 'solid', color: '#ffffff' },
  width = 1080,
  height = 1920,
  fps = 30,
  duration = 3,
  onProgress,
}) {
  const ffmpeg = await getFFmpeg()
  const totalFrames = fps * duration
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  // pre-load fonts into canvas context
  await document.fonts.ready

  const writtenFiles = []

  for (let i = 0; i < totalFrames; i++) {
    const time = i / fps
    renderFrame(ctx, {
      text,
      animation,
      fontFamily,
      textDirection,
      textScaleX,
      textScaleY,
      textColor,
      variant: 'studio',
      time,
      width,
      height,
      background: 'green',
    })

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
    const arrayBuffer = await blob.arrayBuffer()
    const uint8 = new Uint8Array(arrayBuffer)
    const filename = `frame${String(i).padStart(5, '0')}.png`
    await ffmpeg.writeFile(filename, uint8)
    writtenFiles.push(filename)

    if (onProgress) {
      onProgress(Math.round((i / totalFrames) * 80))
    }
  }

  if (onProgress) onProgress(82)

  const outputName = `ugoku_telop_free_${animation}.mp4`
  await ffmpeg.exec([
    '-framerate', String(fps),
    '-i', 'frame%05d.png',
    '-c:v', 'libx264',
    '-pix_fmt', 'yuv420p',
    '-crf', '18',
    '-preset', 'ultrafast',
    outputName,
  ])

  if (onProgress) onProgress(96)

  const data = await ffmpeg.readFile(outputName)
  const mp4Blob = new Blob([data.buffer], { type: 'video/mp4' })

  // cleanup
  for (const f of writtenFiles) {
    try { await ffmpeg.deleteFile(f) } catch { /* ignore */ }
  }
  try { await ffmpeg.deleteFile(outputName) } catch { /* ignore */ }

  if (onProgress) onProgress(100)

  return { blob: mp4Blob, filename: outputName }
}
