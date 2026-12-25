import { blend, drawing, pulse, progress } from './draw.ts'

// The whole tree is 47 LEDs tall. Branches overlap from the bottom up.
const branches = [[29, 40, 16], [22, 33, 14], [15, 26, 11], [9, 19, 8], [5, 12, 5]]
const pine = [0x153d41, 0x19554c, 0x236e57, 0x308363, 0x489b73]
const ornaments = [
  [8, 35, 0xd74d5a], [17, 33, 0xe7a743], [25, 35, 0x5d98d0],
  [12, 28, 0x9965c8], [21, 27, 0xd5425e], [6, 30, 0xdda444],
  [9, 22, 0x559cda], [16, 23, 0xe59739], [23, 21, 0xd45b89],
  [13, 16, 0xd43e53], [20, 15, 0x8c78d5], [16, 10, 0xe2a645],
]

function section(t: number, offset: number) {
  const { pixels, pixel, sprite, star, snow, glow } = drawing(0x142037, 0x253556)
  snow(t, 11)
  sprite(14, 37 - offset, ['abbb', 'abbb', 'abbc', 'abbc', 'abbc', 'abbc', 'abbc', 'abbc', 'abbc'], {
    a: 0x87553c, b: 0x684237, c: 0x543037,
  })
  for (const [top, bottom, width] of branches) {
    for (let dx = -width; dx <= width; dx++) {
      const edge = Math.abs(dx)
      const tip = bottom - (edge % 3 === 1 ? 1 : 0) - (edge % 6 === 0 ? 1 : 0)
      const start = top + Math.round(edge * (bottom - top - 1) / width)
      for (let y = start; y <= tip; y++) {
        const shade = y === tip ? 0 : (y + edge + top) % 4
        pixel(16 + dx, y - offset, pine[shade + (dx < 0 ? 1 : 0)])
      }
    }
  }
  // Each swag passes behind the bulbs. Its beads glint one at a time.
  for (const [height, radius] of [[36, 14], [29, 11], [22, 9], [15, 6], [9, 3]]) {
    for (let dx = -radius; dx <= radius; dx++) {
      const x = 16 + dx
      const y = height - offset + Math.round(1.7 * Math.cos(dx * 3 / radius))
      pixel(x, y, dx % 2 ? 0xb27745 : 0xe9b85e)
      star(x, y, 0.78 * pulse((t * 2 + height - x * 0.38 + 12) % 9, 5, 0.74))
    }
  }
  for (const [i, [x, at, color]] of ornaments.entries()) {
    const y = at - offset
    const sparkle = pulse((t + i * 2.4) % 4.4, 2, 0.72)
    sprite(x - 2, y - 3, ['..g..', '.aaa.', 'ahaar', 'aaarb', 'arrbb', '.bbb.'], {
      g: 0xe4c17b, h: blend(color, 0xffeed2, 0.55), a: color,
      r: blend(color, 0x210e39, 0.3), b: blend(color, 0x210e39, 0.63),
    })
    star(x - 1, y - 1, sparkle)
  }
  for (const [x, y, color, ribbon] of [
    [1, 41, 0xb84657, 0xeec365], [8, 42, 0x467ab7, 0x84c6ca],
    [19, 41, 0xc78d41, 0xe65055], [25, 42, 0xb83959, 0xeac588],
  ]) {
    sprite(x, y - offset, ['.g.g.', '..g..', 'rrgrr', 'ggggg', 'rrgrr', 'rrgrr'], { r: color, g: ribbon })
  }
  const light = 0.7 + 0.2 * Math.cos(t * 3.4)
  glow(16, 2 - offset, 0xf6b138, light)
  sprite(13, -offset, ['...g...', '...w...', 'ggwwwgg', '.gwwwg.', '..gwg..', '.gg.gg.'], {
    g: 0xe5a640, w: blend(0xe6aa47, 0xffedb0, light),
  })
  for (const [x, y, at] of [[9, 3, 25.2], [22, 2, 26.2], [16, 2, 27.6], [6, 5, 28.1]]) {
    star(x, y, pulse(t, at, 0.85))
  }
  return pixels
}

export function tree(t: number) {
  // Keep the edges of the ornaments crisp for most of each one-row move.
  const position = 39 * (1 - progress(t, 1.7, 25.1))
  const row = Math.floor(position)
  const a = section(t, row)
  const fraction = progress(position - row, 0.28, 0.72)
  if (!fraction) return a
  const b = section(t, row + 1)
  return a.map((rgb, i) => blend(rgb, b[i], fraction))
}
