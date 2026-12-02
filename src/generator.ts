/**
 * 本地演示生成器。
 * 当前没有接入真实模型后端，这里用浏览器 Canvas / MediaRecorder
 * 产出「真实可预览」的图片与视频结果，用于打通生成 → 回填节点的完整交互链路。
 * 后续接入模型时，仅需替换本模块的实现。
 */

export interface GenParams {
  prompt: string
  ratio: string
  resolution: string
  count?: number
  duration?: number
}

const RATIO_MAP: Record<string, [number, number]> = {
  '1:1': [1, 1],
  '16:9': [16, 9],
  '9:16': [9, 16],
  '4:3': [4, 3],
  '3:4': [3, 4],
}

const RES_BASE: Record<string, number> = {
  '1K': 512,
  '2K': 768,
  '4K': 1024,
  '480p': 480,
  '720p': 720,
  '1080p': 960,
}

function hash(str: string): number {
  let h = 0
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0
  return Math.abs(h)
}

function dimsOf(ratio: string, resolution: string): [number, number] {
  const [rw, rh] = RATIO_MAP[ratio] ?? [1, 1]
  const base = RES_BASE[resolution] ?? 512
  if (rw >= rh) return [base, Math.round((base * rh) / rw)]
  return [Math.round((base * rw) / rh), base]
}

function drawFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  prompt: string,
  t: number,
) {
  const seed = hash(prompt || 'canvo')
  const hue = (seed + Math.floor(t * 40)) % 360
  const g = ctx.createLinearGradient(0, 0, w, h)
  g.addColorStop(0, `hsl(${hue}, 55%, 22%)`)
  g.addColorStop(1, `hsl(${(hue + 70) % 360}, 60%, 12%)`)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)

  // 漂浮光斑，模拟生成内容
  for (let i = 0; i < 5; i++) {
    const px = ((seed >> i) % 100) / 100
    const py = ((seed >> (i + 3)) % 100) / 100
    const r = (w / 8) * (0.5 + ((seed >> (i + 5)) % 10) / 10)
    const cx = px * w + Math.sin(t * 2 + i) * w * 0.06
    const cy = py * h + Math.cos(t * 2 + i) * h * 0.06
    const rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
    rg.addColorStop(0, `hsla(${(hue + i * 30) % 360}, 80%, 60%, 0.5)`)
    rg.addColorStop(1, 'hsla(0,0%,0%,0)')
    ctx.fillStyle = rg
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.fill()
  }

  // 提示词水印
  ctx.fillStyle = 'rgba(255,255,255,0.85)'
  ctx.font = `${Math.max(12, Math.round(w / 28))}px sans-serif`
  const label = prompt.trim() || 'Canvo 演示生成'
  ctx.fillText(label.slice(0, 24), w * 0.06, h * 0.9)
}

function makeCanvas(w: number, h: number) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('无法创建画布上下文')
  return { canvas, ctx }
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('图片编码失败'))), 'image/png')
  })
}

/** 生成图片：返回 count 张 PNG Blob */
export async function generateImage(params: GenParams): Promise<Blob[]> {
  const [w, h] = dimsOf(params.ratio, params.resolution)
  const count = Math.max(1, params.count ?? 1)
  const out: Blob[] = []
  for (let i = 0; i < count; i++) {
    const { canvas, ctx } = makeCanvas(w, h)
    drawFrame(ctx, w, h, params.prompt + '#' + i, i * 0.7)
    out.push(await canvasToBlob(canvas))
  }
  return out
}

/** 生成视频：用 MediaRecorder 录制一段 Canvas 动画，返回 WebM Blob */
export async function generateVideo(params: GenParams): Promise<Blob> {
  const MediaRecorderCtor =
    typeof MediaRecorder !== 'undefined' ? MediaRecorder : undefined
  if (!MediaRecorderCtor) throw new Error('当前浏览器不支持视频生成演示')

  const [w, h] = dimsOf(params.ratio, params.resolution)
  const { canvas, ctx } = makeCanvas(w, h)
  const stream = (canvas as HTMLCanvasElement & { captureStream?: (fps?: number) => MediaStream })
    .captureStream?.(30)
  if (!stream) throw new Error('当前浏览器不支持视频生成演示')

  const mime = MediaRecorderCtor.isTypeSupported('video/webm;codecs=vp9')
    ? 'video/webm;codecs=vp9'
    : 'video/webm'
  const recorder = new MediaRecorderCtor(stream, { mimeType: mime })
  const chunks: BlobPart[] = []
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data)
  }

  const duration = Math.min(Math.max(params.duration ?? 3, 1), 6)
  const done = new Promise<Blob>((resolve) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: 'video/webm' }))
  })

  recorder.start()
  const start = performance.now()
  await new Promise<void>((resolve) => {
    const tick = () => {
      const t = (performance.now() - start) / 1000
      drawFrame(ctx, w, h, params.prompt, t)
      if (t < duration) requestAnimationFrame(tick)
      else resolve()
    }
    tick()
  })
  recorder.stop()
  return done
}
