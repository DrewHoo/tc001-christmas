import { drawing, ease, progress, pulse } from './draw.ts'

const snow = {
  w: 0xe2e4d9, s: 0xadc7d8, b: 0x769ab6, k: 0x2a2142, o: 0xf78b35,
  g: 0xefab5c, r: 0xe34358, p: 0x8973d3, l: 0xbda7ed, t: 0xb37458,
}
const hat = ['.lpp.', 'lpppl']

export function snowman(t: number) {
  const { pixels, pixel, sprite, star, snow: flakes } = drawing(0x29244c, 0x75638a)
  flakes(t, 10)
  for (const x of [1, 30]) {
    sprite(x - 3, 1, ['...s...', '..mmt..', '...t...', '.ssmtt.', '..mmt..', 'ssmmttt'], {
      m: 0x336070, t: 0x26415b, s: 0x738ba6,
    })
  }
  pixels.fill(0x8198b9, 224)
  for (const x of [0, 1, 3, 10, 21, 27, 30, 31]) pixel(x, 7, 0xa2b3c8)

  // One child rolls the base. The other lifts the smaller snowball on top.
  const base = Math.round(8 + 7 * ease(t, 0.3, 5.5))
  const lift = ease(t, 6.2, 9.4)
  const head = Math.round(25 - 5 * ease(t, 2, 6) - 5 * lift)
  const height = Math.round(4 - 3 * lift - 1.6 * Math.sin(Math.PI * lift))
  const blink = [18.7, 23.6, 27.5].some(at => Math.abs(t - at) < 0.15)
  const look = t > 21 && t < 24 ? 1 : t > 25 && t < 27 ? -1 : 0
  const hop = Math.round(pulse(t, 23, 0.52) + pulse(t, 26, 0.52))
  const y = height - hop
  sprite(base - 3, 4 - hop, ['..www..', '.wwwws.', 'wwwwwss', '.sssss.'], snow)
  sprite(head - 2 + look, y, ['.wws.', 'wwwws', '.wws.'], snow)
  if (t > 10.2) {
    pixel(15, 6 - hop, snow.k)
    pixel(15 + look, y + 2, snow.o)
  }
  if (t > 11.5) {
    sprite(13, 4 - hop, ['rrrgr', '....r', Math.sin(t * 3) > 0 ? '.....g' : '....g'], snow)
    for (const d of [-1, 1]) {
      const wave = t > 17 && Math.sin(t * 4 + d * 0.6) > -0.2
      pixel(15 + d * 3, 5 - hop, snow.t)
      pixel(15 + d * 4, (wave ? 4 : 5) - hop, snow.t)
      pixel(15 + d * 5, (wave ? 3 : 5) - hop, snow.r)
    }
  }
  if (t >= 13) {
    const u = progress(t, 13, 16.2)
    sprite(7 + 6 * u + look, 3 * (1 - u) - 1.38 * Math.sin(Math.PI * u) - hop, hat, snow)
  }
  if (t > 16.8 && !blink) {
    pixel(14 + look, y + 1, snow.k)
    pixel(16 + look, y + 1, snow.k)
  }
  for (const [x, row, at] of [[10, 1, 16], [21, 2, 16.7], [19, 0, 17.4], [11, 2, 23], [20, 1, 26]]) {
    star(x, row, pulse(t, at, 0.86))
  }

  for (const d of [-1, 1]) {
    const left = d === 1
    const x = left ? base - 6 - 3 * ease(t, 11.6, 13.6) :
      28 - 6 * ease(t, 2, 7) + 2 * ease(t, 10, 12)
    const walking = left ? t < 5.5 || (t > 11.6 && t < 13.6) : (t > 2 && t < 7) || (t > 10 && t < 12)
    const jump = t > 18 && Math.sin(t * 3 + d) > 0.56
    const row = jump ? 1 : 2
    const ink = {
      c: left ? 0xe44c62 : 0x339fa8, m: left ? 0xb83859 : 0x217588,
      h: left ? 0xf0bb60 : 0xe9936e, s: left ? 0xe2a377 : 0xb97457,
      w: 0xe2e2d5, k: 0x312746, b: 0x54344b,
    }
    sprite(x - 1, row, [
      '.w.', 'ccc', 'bsk', 'bss', 'mcc',
      walking && Math.floor(t * 4) % 2 ? '.kk' : 'k.k',
    ], ink, !left)
    const reach = left ? t > 12.6 && t < 14.8 : t > 6 && t < 10
    pixel(x - d, row + 3, ink.h)
    pixel(x - d * 2, row + 3, ink.h)
    pixel(x + d * 2, row + (jump || reach ? 3 : 4), ink.c)
    if (jump) {
      pixel(x - d * 2, row + 2, ink.c)
      pixel(x + d * 2, row + 2, ink.h)
    }
  }
  return pixels
}
