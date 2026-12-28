import type { BoardPage, Stroke } from '../protocol'
import { BOARD_BG, BOARD_H, BOARD_W, TEXT_SIZE } from './model'

const FONT_FAMILY = '"Archivo Variable", ui-sans-serif, system-ui, sans-serif'

export function textFont(width: number) {
  return `500 ${TEXT_SIZE[width] ?? 40}px ${FONT_FAMILY}`
}

function freehand(ctx: CanvasRenderingContext2D, p: number[]) {
  if (p.length < 2) return
  if (p.length <= 4) {
    ctx.beginPath()
    ctx.arc(p[0]!, p[1]!, ctx.lineWidth / 2, 0, Math.PI * 2)
    ctx.fill()
    return
  }
  ctx.beginPath()
  ctx.moveTo(p[0]!, p[1]!)
  for (let i = 2; i < p.length - 2; i += 2) {
    const mx = (p[i]! + p[i + 2]!) / 2
    const my = (p[i + 1]! + p[i + 3]!) / 2
    ctx.quadraticCurveTo(p[i]!, p[i + 1]!, mx, my)
  }
  ctx.lineTo(p[p.length - 2]!, p[p.length - 1]!)
  ctx.stroke()
}

function arrowHead(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number) {
  const angle = Math.atan2(y2 - y1, x2 - x1)
  const len = Math.max(14, ctx.lineWidth * 4)
  ctx.beginPath()
  ctx.moveTo(x2, y2)
  ctx.lineTo(x2 - len * Math.cos(angle - Math.PI / 7), y2 - len * Math.sin(angle - Math.PI / 7))
  ctx.lineTo(x2 - len * Math.cos(angle + Math.PI / 7), y2 - len * Math.sin(angle + Math.PI / 7))
  ctx.closePath()
  ctx.fill()
}

/**
 * Draw one stroke in board coordinates. `previewEraser` paints the board color instead of
 * cutting through, for the live layer that sits above the committed strokes.
 */
export function drawStroke(ctx: CanvasRenderingContext2D, s: Stroke, previewEraser = false) {
  const p = s.points
  ctx.save()
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.strokeStyle = s.color
  ctx.fillStyle = s.color
  ctx.lineWidth = s.width
  switch (s.tool) {
    case 'pen':
      freehand(ctx, p)
      break
    case 'highlighter':
      ctx.globalAlpha = 0.35
      ctx.lineWidth = s.width * 3
      freehand(ctx, p)
      break
    case 'eraser':
      ctx.lineWidth = s.width * 4
      if (previewEraser) {
        ctx.strokeStyle = BOARD_BG
        ctx.fillStyle = BOARD_BG
      } else {
        ctx.globalCompositeOperation = 'destination-out'
        ctx.strokeStyle = '#000'
        ctx.fillStyle = '#000'
      }
      freehand(ctx, p)
      break
    case 'line':
    case 'arrow': {
      const [x1, y1, x2, y2] = [p[0]!, p[1]!, p[2] ?? p[0]!, p[3] ?? p[1]!]
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.stroke()
      if (s.tool === 'arrow') arrowHead(ctx, x1, y1, x2, y2)
      break
    }
    case 'rect':
    case 'ellipse': {
      const [x1, y1, x2, y2] = [p[0]!, p[1]!, p[2] ?? p[0]!, p[3] ?? p[1]!]
      const x = Math.min(x1, x2)
      const y = Math.min(y1, y2)
      const w = Math.abs(x2 - x1)
      const h = Math.abs(y2 - y1)
      ctx.beginPath()
      if (s.tool === 'rect') ctx.rect(x, y, w, h)
      else ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2)
      if (s.fill) {
        ctx.globalAlpha = 0.28
        ctx.fill()
        ctx.globalAlpha = 1
      }
      ctx.stroke()
      break
    }
    case 'text':
      if (s.text) {
        ctx.font = textFont(s.width)
        ctx.textBaseline = 'top'
        ctx.fillText(s.text, p[0]!, p[1]!)
      }
      break
  }
  ctx.restore()
}

export function drawStrokes(ctx: CanvasRenderingContext2D, strokes: Stroke[], previewEraser = false) {
  for (const s of strokes) drawStroke(ctx, s, previewEraser)
}

/** Render a page to a canvas at board size times `scale`, with the board background. */
export function renderPageCanvas(page: BoardPage, scale = 1) {
  const layer = document.createElement('canvas')
  layer.width = BOARD_W * scale
  layer.height = BOARD_H * scale
  const lctx = layer.getContext('2d')!
  lctx.setTransform(scale, 0, 0, scale, 0, 0)
  drawStrokes(lctx, page.strokes)

  const out = document.createElement('canvas')
  out.width = layer.width
  out.height = layer.height
  const ctx = out.getContext('2d')!
  ctx.fillStyle = BOARD_BG
  ctx.fillRect(0, 0, out.width, out.height)
  ctx.drawImage(layer, 0, 0)
  return out
}

export function slug(text: string) {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'board'
  )
}

export function downloadPagePng(page: BoardPage, fileBase: string) {
  return new Promise<boolean>((resolve) => {
    const canvas = renderPageCanvas(page, 1)
    canvas.toBlob((blob) => {
      if (!blob) return resolve(false)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${slug(fileBase)}-${slug(page.name)}.png`
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 2000)
      resolve(true)
    }, 'image/png')
  })
}

/** Open every page in a printable window and start printing, so people can save the board as a PDF. */
export function printPages(pages: BoardPage[], title: string) {
  const win = window.open('', '_blank', 'width=1100,height=800')
  if (!win) return false
  const doc = win.document
  doc.title = `${title}: whiteboard`
  const style = doc.createElement('style')
  style.textContent = `
    @page { size: landscape; margin: 12mm; }
    * { box-sizing: border-box; }
    body { margin: 0; padding: 16px; font-family: system-ui, sans-serif; color: #0e1a2b; background: #fff; }
    header { margin-bottom: 16px; }
    header h1 { font-size: 18px; margin: 0; }
    header p { font-size: 12px; margin: 4px 0 0; color: #5f6b7d; }
    section { break-after: page; page-break-after: always; margin-bottom: 24px; }
    section:last-child { break-after: auto; page-break-after: auto; }
    section h2 { font-size: 13px; font-weight: 600; margin: 0 0 6px; }
    img { display: block; width: 100%; height: auto; border-radius: 6px; }
  `
  doc.head.appendChild(style)
  const header = doc.createElement('header')
  const h1 = doc.createElement('h1')
  h1.textContent = `${title} whiteboard`
  const sub = doc.createElement('p')
  sub.textContent = `${pages.length} ${pages.length === 1 ? 'page' : 'pages'}, exported ${new Date().toLocaleString()}`
  header.append(h1, sub)
  doc.body.appendChild(header)
  const images: HTMLImageElement[] = []
  pages.forEach((page, i) => {
    const section = doc.createElement('section')
    const h2 = doc.createElement('h2')
    h2.textContent = `${page.name} (${i + 1} of ${pages.length})`
    const img = doc.createElement('img')
    img.alt = page.name
    img.src = renderPageCanvas(page, 1).toDataURL('image/png')
    images.push(img)
    section.append(h2, img)
    doc.body.appendChild(section)
  })
  void Promise.all(images.map((img) => img.decode().catch(() => undefined))).then(() => {
    win.focus()
    win.print()
  })
  return true
}
