import { drawing, ease, progress, pulse } from './draw.ts'

const coat = {
  a: 0xd3a270, t: 0xe3b47f, b: 0xc08558, d: 0xaa714b, k: 0x291931,
  w: 0xe3d4b7, g: 0xeabd62, r: 0xd94a4e, n: 0x834554,
}

const sleigh = [
  '....rrrr.....',
  '...w.rrrr....',
  '.g..wwwwww...',
  'gmg.wpkpkp...',
  'mmmgdwwwww.rg',
  'rrrrrrrwrrrg.',
  '.ddgddddgd.g.',
  '..ggggggggg..',
]
const santa = {
  r: 0xe14b51, d: 0x9b3048, w: 0xe8e0d4, p: 0xe6a27b,
  g: 0xe7b45e, m: 0x469579, k: 0x271931,
}

export function flight(t: number) {
  const { pixels, pixel, star, sprite, glow } = drawing(0x181634, 0x443862)
  for (const [x, y] of [[1, 3], [8, 1], [13, 3], [17, 0], [22, 2], [30, 1], [26, 4]]) {
    pixel(x, y, 0xccc8ec, 0.12 + 0.16 * pulse((t + x) % 4, 2, 1.5))
  }
  sprite(14, 0, ['.c..', 'cc..', 'cc.c', '.cc.'], { c: 0xb8aec5 })
  const wrapping = [[0xd64457, 0xf1bb63], [0x289780, 0xb7dec4], [0x766ad0, 0xf3af99], [0xce3c56, 0xe9ca76]]
  for (const [i, [r, g]] of wrapping.entries()) {
    const x = 3 + i * 8
    const fall = t - (17 + i * 2.6)
    sprite(x - 3, 5, ['.....h.', '..sssh.', '.snwns.'], { s: 0x53547d, n: 0x25203f, h: 0x3c3555, w: 0x744e53 })
    glow(x, 7, 0xecac5b, ease(fall, 1.48, 2.2) * 0.75)
    if (fall < 0) continue
    const u = progress(fall, 0, 1.5)
    const y = 1 + 2 * u - 1.9 * Math.sin(Math.PI * u) - pulse(fall, 1.75, 0.25)
    sprite(x - 2 * u, y, ['.g.g.', 'rrgrr', 'ggggg', 'rrgrr'], { g, r })
    star(x - 3, 2, pulse(fall, 2.2, 0.65))
  }

  // The team crosses at a gallop, then slows over the chimneys.
  const x = Math.round(t < 13 ? -92 + 83 * t / 13 : 3 + (t - 17) * 8 / 2.6)
  for (let i = 0; i < 8; i++) {
    const left = x + 14 + 10 * i
    const phase = t * 0.94 - i * 0.19
    const stride = Math.floor(phase * 4 + 12) % 4
    const y = Math.sin(phase * 2 * Math.PI) > 0.2 ? 0 : 1
    for (let j = -5; j <= 4; j++) pixel(left + j, y + (Math.abs(j) < 3 ? 4 : 3), 0x5d4651)
    sprite(left, y, [
      '...a.a.a.',
      '....aaa..',
      '....btkb.',
      'w...rrttn',
      '.bbbbg...',
      ['.bddbt...', '.bddb....', '.bddbt...', '.bddbt...'][stride],
      ['b.....t..', '..b.b....', '.b...t...', 'bb....tt.'][stride],
    ], i % 2 ? coat : { ...coat, b: 0xb87451, a: 0xbf8c66, r: 0x429572 })
  }
  sprite(x, 0, sleigh, santa)
  const wave = Math.sin(t * 4) > 0
  pixel(x + 10, 4, santa.r)
  pixel(x + 11, wave ? 3 : 4, santa.w)
  return pixels
}
