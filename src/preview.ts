import { crc32, deflateSync } from 'node:zlib'
import { scenes } from './scenes.ts'
import { durationMs } from './draw.ts'

// The six faces sit side by side, with one row of faces per animation frame.
const faces = scenes.map(scene => scene.draw)
const width = faces.length * 32
const fps = 15
const count = durationMs / 1000 * fps
const stride = 1 + width * 3 // one PNG filter byte before each scanline
const rows = Buffer.alloc(stride * count * 8)
for (let i = 0; i < count; i++) {
  faces.forEach((draw, column) => {
    const pixels = draw(i / fps)
    if (pixels.length !== 256 || !pixels.every(c => Number.isInteger(c) && c >= 0 && c <= 0xffffff)) {
      throw Error(`Invalid ${draw.name} frame ${i}`)
    }
    pixels.forEach((rgb, j) => {
      const y = 8 * i + Math.floor(j / 32)
      rows.writeUIntBE(rgb, y * stride + 1 + 3 * (32 * column + j % 32), 3)
    })
  })
}

function uint(n: number) {
  const b = Buffer.alloc(4)
  b.writeUInt32BE(n)
  return b
}
function chunk(name: string, data: Buffer) {
  const body = Buffer.concat([Buffer.from(name), data])
  return Buffer.concat([uint(data.length), body, uint(crc32(body))])
}
export const png = Buffer.concat([
  Buffer.from('89504e470d0a1a0a', 'hex'),
  chunk('IHDR', Buffer.concat([uint(width), uint(8 * count), Buffer.from([8, 2, 0, 0, 0])])),
  chunk('IDAT', deflateSync(rows, { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
])
