import { durationMs, type Frame } from './draw.ts'

// During the fade the old scene still owns its GIF. Inline a single frame
// in the incoming script so it can wait to load the next animation.
export function still(pixels: Frame) {
  const palette = [...new Set(pixels)]
  if (pixels.length !== 256 || palette.length > 128) throw Error('Invalid opening frame')
  const table = Buffer.alloc(128 * 3)
  palette.forEach((rgb, i) => table.writeUIntBE(rgb, i * 3, 3))
  const bytes = [...Buffer.from('GIF89a'), 32, 0, 8, 0, 0xf6, 0, 0, ...table]
  bytes.push(0x21, 0xf9, 4, 4, 0, 0, 0, 0)
  bytes.push(0x2c, 0, 0, 0, 0, 32, 0, 8, 0, 0, 7)
  for (let j = 0; j < 256; j += 64) {
    bytes.push(65, 128, ...pixels.slice(j, j + 64).map(rgb => palette.indexOf(rgb)))
  }
  bytes.push(1, 129, 0, 0x3b)
  return Buffer.from(bytes)
}

// Reserve index zero for unchanged LEDs. Keep common colors and spend the
// remaining entries on shades furthest from those already in the palette.
function colors(frames: Frame[]) {
  const counts = new Map<number, number>()
  for (const frame of frames) {
    for (const c of frame) counts.set(c, (counts.get(c) ?? 0) + 1)
  }
  const entries = [...counts].map(([rgb, count]) => ({
    rgb, count, index: 0, distance: Infinity, weight: Math.sqrt(count),
  }))
  const table = Buffer.alloc(128 * 3)
  let next = entries.reduce((a, b) => a.count >= b.count ? a : b)
  for (let i = 1; i <= 127 && next.distance > 0; i++) {
    const c = next.rgb
    table.writeUIntBE(c, i * 3, 3)
    let best = -1
    for (const e of entries) {
      const d = ((e.rgb >> 16) - (c >> 16)) ** 2 +
        (((e.rgb >> 8) & 255) - ((c >> 8) & 255)) ** 2 + ((e.rgb & 255) - (c & 255)) ** 2
      if (d < e.distance) {
        e.index = i
        e.distance = d
      }
      if (e.distance * e.weight > best) {
        next = e
        best = e.distance * e.weight
      }
    }
  }
  return { table, indices: new Map(entries.map(e => [e.rgb, e.index])) }
}

// GIF LZW with a 7-bit palette. Clear before the decoder needs 9-bit codes.
function lzw(pixels: number[]) {
  const codes = [128]
  const pairs = new Map<number, number>()
  let prefix = pixels[0]
  for (let i = 1; i < pixels.length; i++) {
    const pair = prefix * 256 + pixels[i]
    const code = pairs.get(pair)
    if (code !== undefined) {
      prefix = code
      continue
    }
    codes.push(prefix)
    if (pairs.size === 124) {
      codes.push(128)
      pairs.clear()
    } else {
      pairs.set(pair, 130 + pairs.size)
    }
    prefix = pixels[i]
  }
  codes.push(prefix, 129)
  return codes
}

// NG keeps the compressed GIF in RAM. Store just the changed rectangle in
// each frame and leave the other pixels in the decoder's canvas.
export function sceneGif(draw: (seconds: number) => Frame, ticks: number) {
  const step = 24 * ticks
  const frames = Array.from({ length: Math.ceil(durationMs / step) }, (_, i) => draw(i * step / 1000))
  const { table, indices } = colors(frames)
  const bytes = [...Buffer.from('GIF89a'), 32, 0, 8, 0, 0xf6, 0, 0, ...table]
  let previous: number[] = []
  let delayAt = 0
  let held = 0
  for (const frame of frames) {
    const pixels = frame.map(c => indices.get(c)!)
    let x0 = 32, y0 = 8, x1 = -1, y1 = -1
    const delta = pixels.map((index, i) => {
      if (previous[i] === index) return 0
      const x = i % 32, y = i >> 5
      x0 = Math.min(x0, x)
      y0 = Math.min(y0, y)
      x1 = Math.max(x1, x)
      y1 = Math.max(y1, y)
      return index
    })
    if (x1 >= 0) {
      held = 0
      delayAt = bytes.length + 4
      bytes.push(0x21, 0xf9, 4, 5, 0, 0, 0, 0)
      bytes.push(0x2c, x0, 0, y0, 0, x1 - x0 + 1, 0, y1 - y0 + 1, 0, 0, 7)
      const rect = []
      for (let y = y0; y <= y1; y++) rect.push(...delta.slice(y * 32 + x0, y * 32 + x1 + 1))
      const codes = lzw(rect)
      for (let i = 0; i < codes.length; i += 255) {
        const block = codes.slice(i, i + 255)
        bytes.push(block.length, ...block)
      }
      bytes.push(0)
      previous = pixels
    }
    // NG advances at the first 24 ms tick after the requested delay.
    held += step
    const delay = Math.floor((held - 8) / 10)
    bytes[delayAt] = delay & 255
    bytes[delayAt + 1] = delay >> 8
  }
  bytes.push(0x3b)
  const data = Buffer.from(bytes)
  data.writeUInt16LE(6000, delayAt) // Keep the ending through the fade out.
  return data
}
