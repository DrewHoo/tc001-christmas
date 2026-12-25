// GitHub displays the animations at their native size. Enlarge the LEDs and
// start at the same moments as the browser preview for a useful still image.
import { execFileSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { blend, durationMs, ease } from './src/draw.ts'
import { scenes } from './src/scenes.ts'

const starts = [18.45, 19.3, 21, 13.7, 9.7, 7.7]
const fps = 15
const duration = durationMs / 1000
const count = fps * duration
mkdirSync('docs/gifs', { recursive: true })

for (const [index, { id, draw }] of scenes.entries()) {
  const opening = draw(0)
  const input = Buffer.alloc(count * 256 * 3)
  for (let i = 0; i < count; i++) {
    const t = ((Math.round(starts[index] * fps) + i) % count) / fps
    const fade = ease(t, duration - 1.4, duration)
    draw(t).forEach((c, j) => {
      input.writeUIntBE(blend(c, opening[j], fade), 3 * (i * 256 + j), 3)
    })
  }

  // Compute the palette at 32×8. The extra column adds the grid color.
  const filter = [
    '[0:v]split[small][scene]',
    '[small]pad=33:8:0:0:color=0x090910,palettegen[colors]',
    '[scene]scale=512:128:flags=neighbor,pad=514:130:0:0:color=0x090910,drawgrid=w=16:h=16:t=2:c=0x090910[leds]',
    '[leds][colors]paletteuse=dither=none:diff_mode=rectangle',
  ].join(';')
  const file = `docs/gifs/${id}.gif`
  execFileSync('ffmpeg', [
    '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '32x8', '-r', String(fps),
    '-i', 'pipe:0', '-filter_complex', filter, '-loop', '0', file,
  ], { input })
  console.log(file)
}
