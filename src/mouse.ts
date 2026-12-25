import { drawing, ease, pulse } from './draw.ts'

const room = {
  w: 0xd9c1a2, r: 0xdb4054, d: 0x993349, m: 0x3a9674, g: 0xcc874d,
  b: 0x743641, a: 0x934b43, k: 0x29182b, f: 0x452234, l: 0xb06842,
}
const fur = {
  w: 0xe3d3c8, s: 0xb3a7bd, b: 0x84789e, p: 0xe9879b, k: 0x241631,
}
const chips = { c: 0xd89549, d: 0xaf6338, g: 0xf0bc6b, k: 0x5b2b29 }

export function mouse(t: number) {
  const { pixels, pixel, sprite, glow } = drawing(0x311d39, 0x593044)
  pixels.fill(0x925342, 224)
  sprite(-2, 2, ['.kkkk.', 'kkkkkk', 'kkkkkk', 'kkkkkk', 'kkkkkk'], room)
  sprite(20, 0, [
    'mmrmmgmmrmmm',
    'gggggggggggg',
    '.abbbbbbbba.',
    '.bakkkkkkab.',
    '.abkkffkkba.',
    '.bakffffkab.',
    '.abglallgba.',
    'bbbbbbbbbbbb',
  ], room)
  sprite(18, 1, ['.ww', '.rr', '.rr', 'wrd'], room)
  sprite(29, 1, ['ww.', 'rr.', 'rr.', 'drw'], room)
  for (let x = 23; x <= 28; x++) {
    const flicker = Math.sin(t * 4.8 + x) + 0.55 * Math.sin(t * 8 - 2 * x)
    const height = Math.round([0.4, 1.8, 2.6, 1.3, 1.8, 0.35][x - 23] + 0.46 * flicker)
    for (let row = 0; row < height; row++) {
      pixel(x, 5 - row, [0xfa943c, 0xf05628, 0xdc3c30][row])
    }
    if (height > 0) glow(x, 5, 0xffcb5d, Math.max(0, 0.5 + 0.35 * flicker))
    pixel(x, 7, 0xf2af57, 0.19 + 0.1 * flicker)
  }

  // Leave a few crumbs on the saucer as the mouse backs into its hole.
  sprite(11, 6, ['.sssssss.', '..bbbbb..'], { s: 0xb0b7ce, b: 0x766481 })
  const pull = ease(t, 11, 14.5) * 6 + ease(t, 15.2, 19.4) * 14
  const cookie = 13 - Math.round(pull)
  if (t > 12 && t < 24.2) pixel(16, 5, chips.c)
  if (t > 13.5 && t < 23.4) pixel(13, 5, chips.g)
  sprite(cookie, 1 + Math.round(ease(pull, 3, 7)), [
    '.ggg.', 'gkccg', 'gcckc', 'ckccd', '.cdd.',
  ], chips)

  const back = t > 20
  const nose = Math.round(back ? -2 + 17 * ease(t, 20.4, 24) - 17 * ease(t, 26.2, 29.5) :
    -1 + 8 * ease(t, 0.1, 3.1) + 5 * ease(t, 4.8, 7.6) - pull)
  const sniff = pulse(t, 4, 0.5) + pulse(t, 8.2, 0.5) + pulse(t, 9.3, 0.46)
  const paw = Math.sin(t * 9) > 0 && nose !== 12 && nose !== 7
  const y = 1 - Math.round(sniff)
  const wag = Math.sin(t * 4) > 0
  sprite(nose - 11, 4, wag ? ['p....', '.p..p', '..pp.'] : ['.p...', 'p.p.p', '...p.'], fur)
  sprite(nose - 7, y, [
    '...ss...', '..spps..', '.bbsss..', 'bssswks.', 'bsswwwsp', '.bbww...',
  ], fur)
  pixel(nose - 6 + Number(paw), 6, fur.p)
  pixel(nose - 2 - Number(paw), 6, fur.p)
  if ((t > 3.6 && t < 3.85) || (t > 24.2 && t < 25.7)) pixel(nose - 2, y + 3, fur.b)
  if (t > 24.2 && t < 26.1) {
    sprite(nose - 1, 2 - Math.round(ease(t, 24.2, 25.4) * 2), ['r.r', 'rrr', '.r.'], { r: 0xe96779 })
  }
  return pixels
}
