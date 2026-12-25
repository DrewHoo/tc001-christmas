import { drawing, ease, progress, pulse } from './draw.ts'

const paint = {
  r: 0xd1434b, d: 0x963549, w: 0xe9cb8e, g: 0xe7a94f, m: 0x429e7a,
  t: 0x247266, f: 0x215052, b: 0x1b1e32, s: 0x687086, a: 0xb87342,
}
const engine = [
  '.............',
  '..ggg..rrrrrr',
  '...d....rwwr.',
  '..gmmmggrwwr.',
  '.wgtttgrrrrr.',
  '.rbbdbbdbbdrb',
  'r............',
]
const caboose = [
  '....rrr....',
  '....bwb....',
  '.rrrrrrrrr.',
  '..dwdrdwd..',
  '..dwdrdwd..',
  'b.rrrgrrr.b',
]

export function train(t: number) {
  const { pixels, pixel, sprite, glow, snow, star } = drawing(0x201935, 0x70526c)
  snow(t, 7)
  for (const x of [0, 5, 19, 23, 30]) {
    sprite(x - 3, x % 2, ['...s...', '..sts..', '...t...', '..mtt..', '.smmts.', '..mtt..', 'smmttts'], {
      m: 0x2a384f, t: 0x252c44, s: 0x4d5069,
    })
  }
  sprite(7, 2, ['.....s.....', '....sbs....', '...sbbbs...', '..swwbwws..', '..bbbrbbb..'], {
    s: 0xad95a1, b: 0x4c324a, w: 0xbb8054, r: 0x99384a,
  })
  for (let i = 0; i < 32; i++) pixel(i, 7, i % 3 === 1 ? 0x4e4359 : 0x757088)
  // Stop at the station. Steam still comes out while the wheels are still.
  const distance = 30 * (1 - (1 - progress(t, 0, 9)) ** 1.4) +
    63 * progress(t, 12.2, 28.6) ** 1.23
  const x = 31 - Math.round(distance)
  function wheels(offset: number, count: number) {
    for (let i = 0; i < count; i++) {
      const left = x + offset + i * 3
      sprite(left, 6, ['dbb'], paint)
      pixel(left + 1, 6, paint.g)
      pixel(left + (Math.floor(distance) % 2 ? 0 : 2), 5, paint.r)
    }
  }

  for (let i = 0; i < 3; i++) {
    const age = (t * 0.9 + i) % 3
    const px = x + 3 + 3 * age
    const py = Math.max(0, 1 - 2 * age)
    const steam = 0.73 * (1 - ease(age, 0.75, 3))
    pixel(px, py, 0xddd2df, steam)
    if (age > 0.45) pixel(px + 1, py, 0xe2ddef, steam * 0.72)
    if (age > 0.9) pixel(px, py + 1, 0xbab2d6, steam * 0.65)
  }
  for (let dx = 2; dx < 7; dx++) {
    for (let dy = -1; dy <= 1; dy++) pixel(x + 1 - dx, 4 + dy, 0xf7bc6e, (7 - dx) * (dy ? 0.018 : 0.045))
  }
  sprite(x, 0, engine, paint)
  glow(x + 1, 4, 0xffdb83, 0.85)
  wheels(2, 3)
  for (const offset of [13, 25, 37]) {
    sprite(x + offset, 4, ['.aaaaaaaaaa.', 'bsrrdrrdrrsb'], paint)
    wheels(offset + 2, 1)
    wheels(offset + 7, 1)
  }
  sprite(x + 15, 0, ['...g...', '..mtm..', '.mmttt.', 'mmmtmtf', '...a...'], {
    ...paint, m: 0x5cae73, t: 0x39845d,
  })
  pixel(x + 17, 2, paint.r)
  pixel(x + 19, 3, paint.g)
  star(x + 18, 0, 0.95 * pulse(t, 10.5, 1.3))
  for (const [i, dx] of [28, 33].entries()) {
    const left = x + dx
    sprite(left - 2, 0, ['..g..', '..m..', '.mmt.', 'mmttf', '..a..'], {
      ...paint, m: i % 2 ? 0x4ab795 : 0x6bae78, t: i % 2 ? 0x248567 : 0x459464,
    })
    star(left, 0, 0.75 * pulse((t + i) % 4, 2, 0.6))
    pixel(left - 1, 3, i % 2 ? paint.r : paint.w)
    pixel(left + 1, 2, i % 2 ? paint.g : paint.r)
  }
  for (const [i, dx] of [38, 41, 44].entries()) {
    sprite(x + dx, i === 1 ? 0 : 1, ['g.g', 'rgr', 'ggg', 'rgr'], {
      g: paint.w, r: [0xd74e60, 0x5389c1, 0x329e86][i],
    })
  }
  sprite(x + 49, 0, caboose, paint)
  glow(x + 59, 4, 0xef5043, 0.85)
  wheels(50, 1)
  wheels(56, 1)
  return pixels
}
