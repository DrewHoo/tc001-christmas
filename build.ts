import { mkdirSync, writeFileSync } from 'node:fs'
import { sceneGif, still } from './src/gif.ts'
import { png } from './src/preview.ts'
import { scenes } from './src/scenes.ts'

mkdirSync('clock/ICONS', { recursive: true })
mkdirSync('clock/SCRIPTS', { recursive: true })
writeFileSync('docs/frames.png', png)

for (const { id, title, draw, ticks } of scenes) {
  const animation = sceneGif(draw, ticks)
  if (animation.length > 25 * 1024) throw Error(`${id} exceeds 25 KiB. Increase ticks in src/scenes.ts.`)
  const first = still(draw(0)).toString('base64')
  const source = `# TC001 32x8
# @name ${title}
# @icons tc001-${id}
# @display 32x8

class Scene
  var start
  def init()
    self.start = 0
  end
  def on_show()
    self.start = now_ms() + settings.get("transitionDurationMs")
  end
  def draw()
    if now_ms() < self.start || !icon("tc001-${id}", 0, 0)
      icon("data:image/gif;base64,${first}", 0, 0)
    end
  end
end
return Scene()
`
  writeFileSync(`clock/ICONS/tc001-${id}.gif`, animation)
  writeFileSync(`clock/SCRIPTS/tc001_${id}.ax`, source)
  console.log(`${title}: ${animation.length} bytes`)
}
