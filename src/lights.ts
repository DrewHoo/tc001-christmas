import { drawing, ease, pulse } from './draw.ts'

const bulbs = [0xf53f52, 0xf6c24e, 0x38dc8f, 0x50a5fb, 0xed5c9b]
const house = [
  '........h..',
  '.....s..h..',
  '....srs.h..',
  '...srrrsr..',
  '..srrrrrs..',
  '.swwqdqwws.',
  'swwqqdqqwws',
]
const walls = { s: 0x788ba9, h: 0x624c65, r: 0x583751, w: 0x614058, q: 0x352c45, d: 0x242139 }

export function lights(t: number) {
  const { pixels, pixel, sprite, star, glow, snow } = drawing(0x131636, 0x404475)
  snow(t, 8)
  sprite(10, 0, ['.m.', 'm..', '.mm'], { m: 0xd7cfae })
  for (const [x, y] of [[2, 1], [14, 0], [20, 1], [28, 0], [31, 2]]) {
    pixel(x, y, 0xf1c784, 0.3 + 0.28 * Math.sin(t * 1.8 + x))
  }
  pixels.fill(0x697fa4, 224)

  // The two rooflines light up bulb by bulb. One bulb needs a second try.
  function bulb(x: number, y: number, index: number, on: number) {
    const age = t - on
    const flicker = 0.7 * pulse(age, 0.24, 0.24) + ease(age, 0.44, 0.94)
    const shimmer = 0.92 + Math.sin(t * 2.3 + index * 3.6) * 0.08
    const color = bulbs[index % bulbs.length]
    glow(x, y, color, 0.24 * flicker)
    pixel(x, y, color, shimmer * flicker)
  }
  for (const side of [0, 1]) {
    const x = side * 21
    sprite(x, 0, house, side ? { ...walls, r: 0x35435e, w: 0x3a526b } : walls, side === 1)
    for (const dx of [3, 7]) {
      const lit = ease(t, 0.8 + side * 4 + dx / 4, 1.8 + side * 4 + dx / 4)
      glow(x + dx, 5, 0xffce78, lit * 0.87)
      glow(x + dx, 6, 0xff9a4c, lit * 0.69)
      pixel(x + dx, 7, 0xe3b583, lit * 0.36)
    }
    for (let i = 0; i < 9; i++) {
      const start = side === 1 && i === 6 ? 22.3 : 3.6 + side * 5.2 + 0.44 * i
      bulb(x + 1 + i, 1 + Math.abs(4 - i), i + 2 * side, start)
    }
  }
  sprite(12, 1, ['....a....', '...aba...', '..abbbc..', '...abc...', '.aabbbcc.', '..abbbc..', 'aabbbbbcc'], {
    a: 0x36806e, b: 0x23544f, c: 0x183e49,
  })
  const lamps = [[12, 7], [14, 6], [17, 6], [19, 7], [18, 5], [16, 5], [14, 4], [15, 3], [17, 3], [16, 2]]
  lamps.forEach(([x, y], i) => bulb(x, y, i, 13 + 0.46 * i))
  star(16, 1, ease(t, 18.4, 19.6) * (0.8 + 0.2 * Math.cos((t - 20) * 2.3)))
  for (const [x, y, when] of [[5, 1, 21], [28, 3, 24], [16, 1, 27]]) {
    star(x, y, 0.86 * pulse(t, when, 0.8))
  }
  return pixels
}
