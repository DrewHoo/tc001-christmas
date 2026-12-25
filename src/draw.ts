// A 32 × 8 frame is 256 RGB888 colors, left to right from the top row.
export type Frame = number[]
export const durationMs = 30_000

// Mix estimated light output, then invert the panel's default power curve.
export function blend(from: number, to: number, coverage: number) {
  if (coverage <= 0) return from
  if (coverage >= 1) return to
  let color = 0
  for (const shift of [16, 8, 0]) {
    const a = ((from >> shift) & 255) / 255
    const b = ((to >> shift) & 255) / 255
    const light = (1 - coverage) * a ** 1.9 + coverage * b ** 1.9
    color = color * 256 + Math.round(255 * light ** (1 / 1.9))
  }
  return color
}

// Positions are in LEDs. Times are seconds into a 30-second turn.
export function progress(t: number, start: number, end: number) {
  return Math.min(1, Math.max(0, (t - start) / (end - start)))
}

export function ease(t: number, start: number, end: number) {
  const u = progress(t, start, end)
  return u * u * (3 - 2 * u)
}

export function pulse(t: number, peak: number, radius: number) {
  return 1 - ease(Math.abs(t - peak), 0, radius)
}

export function drawing(top: number, bottom = top) {
  const pixels: Frame = Array(256).fill(top)
  for (let y = 1; y < 8; y++) pixels.fill(blend(top, bottom, y / 7), 32 * y, 32 * (y + 1))

  function pixel(x: number, y: number, rgb: number, opacity = 1) {
    x = Math.round(x)
    y = Math.round(y)
    if (x < 0 || x >= 32 || y < 0 || y >= 8 || opacity <= 0) return
    const i = y * 32 + x
    pixels[i] = blend(pixels[i], rgb, opacity)
  }

  function sprite(x: number, y: number, rows: string[], ink: Record<string, number>, flip = false) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== '.') pixel(x + (flip ? row.length - i - 1 : i), y + j, ink[row[i]])
      }
    })
  }

  function glow(x: number, y: number, color: number, strength: number) {
    for (const dx of [-1, 0, 1]) {
      for (const dy of [-1, 0, 1]) {
        pixel(x + dx, y + dy, color, strength / (1 + 4 * (dx * dx + dy * dy)))
      }
    }
  }

  function star(x: number, y: number, strength: number) {
    const color = 0xffe9b2
    pixel(x, y, color, strength)
    for (const d of [-1, 1]) {
      pixel(x + d, y, color, strength ** 3 * 0.52)
      pixel(x, y + d, color, strength ** 3 * 0.52)
    }
  }

  function snow(t: number, count: number) {
    for (let i = 0; i < count; i++) {
      const x = (11 * i + 2) % 32 + Math.sin(t * 1.1 + i * 4)
      const y = (i * 3.76 + t * (1 + i % 3 * 0.48)) % 10 - 1
      pixel(x, y, 0xafc4e0, 0.15 + (i % 3) * 0.11)
    }
  }

  return { pixels, pixel, sprite, glow, star, snow }
}
