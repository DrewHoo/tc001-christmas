import { flight } from './sleigh.ts'
import { snowman } from './snowman.ts'
import { lights } from './lights.ts'
import { tree } from './tree.ts'
import { train } from './train.ts'
import { mouse } from './mouse.ts'

// Sample every three 24 ms display ticks. The two scenes that move across
// the whole panel need five ticks per frame to keep each GIF under 25 KiB.
export const scenes = [
  { id: 'sleigh', title: 'Santa and eight reindeer', draw: flight, ticks: 5 },
  { id: 'snowman', title: 'The snowman comes to life', draw: snowman, ticks: 3 },
  { id: 'christmas-lights', title: 'Christmas lights flicker on', draw: lights, ticks: 3 },
  { id: 'christmas-tree', title: 'Up the Christmas tree', draw: tree, ticks: 5 },
  { id: 'toy-train', title: 'A train full of Christmas trees', draw: train, ticks: 3 },
  { id: 'mouse', title: 'A mouse steals Santa’s cookie', draw: mouse, ticks: 3 },
]
