# Christmas on the TC001

Six Christmas animations for the 32×8 LEDs on a Ulanzi TC001. Each scene runs for 30 seconds. The clock plays them on its own once you’ve installed them.

**[Watch in your browser](https://drewhoo.github.io/tc001-christmas/)** · **[Download the clock files](https://github.com/DrewHoo/tc001-christmas/releases/latest/download/tc001-christmas.zip)** · [Installation](#put-them-on-your-clock)

| Santa and eight reindeer | The snowman comes to life |
| :---: | :---: |
| ![Eight reindeer pull Santa’s sleigh over four rooftops. He drops a present on each one.](docs/gifs/sleigh.gif) | ![Two kids build a snowman. When the purple hat lands on his head, he waves and hops.](docs/gifs/snowman.gif) |
| **Christmas lights flicker on** | **Up the Christmas tree** |
| ![Lights flicker on along two snowy roofs and wind up the tree between them.](docs/gifs/christmas-lights.gif) | ![The view climbs from the presents past sparkling ornaments to the star at the top of the tree.](docs/gifs/christmas-tree.gif) |
| **A train full of Christmas trees** | **A mouse steals Santa’s cookie** |
| ![A steam train hauling Christmas trees stops at a snowy station and pulls away.](docs/gifs/toy-train.gif) | ![A mouse drags a cookie away from the fireplace, then comes back for the crumbs.](docs/gifs/mouse.gif) |

The GIFs above start partway through each scene. Choose **Rotation** in the [browser preview](https://drewhoo.github.io/tc001-christmas/) to watch from the beginning with the fades between scenes.

## Put them on your clock

These scenes run on a TC001 with [AWTRIX NG](https://blueforcer.github.io/awtrix-ng/esp32/) 1.3.0. Each scene has a 32×8 GIF and a short Berry script. AWTRIX 3 can’t run the scripts.

1. Unzip the [clock files](https://github.com/DrewHoo/tc001-christmas/releases/latest/download/tc001-christmas.zip) and open the clock’s web interface.
2. Under **Icons → Add**, drop in the GIFs from `ICONS`. Keep the filenames as they are. The enlarged GIFs in this README won’t fit the display.
3. Under **Scripts → Import**, open a matching `.ax` file from `SCRIPTS` and press **Save**. For example, `tc001-mouse.gif` goes with `tc001_mouse.ax`. Repeat for each scene you want.
4. Under **Apps**, drag the scenes into the order you want. Leave at least two apps enabled for the clock to rotate.
5. Under **Display → App rotation**, turn on automatic rotation and set the app duration to **30 seconds**. I use **Fade** for **4.8 seconds** between scenes and set the brightness to **30/255**. The display settings apply to your other apps too.

If a scene stays on its first frame, check the GIF’s name under **Icons**. Each script has a copy of that first frame and can show it even when the GIF is missing.

## Edit a scene

Each [scene](src/scenes.ts) is a TypeScript function that takes the time in seconds and returns 256 RGB colors. For example, [mouse.ts](src/mouse.ts) draws the fireplace, the mouse and the cookie. [draw.ts](src/draw.ts) has the shared drawing functions.

With Node.js 22.18 or newer, run `node build.ts` to regenerate the clock files and the browser preview. Open [docs/index.html](docs/index.html) locally to see your changes. You can drag the slider under any scene to go through it frame by frame.

`node gifs.ts` regenerates the larger GIFs in this README. It needs FFmpeg on your path. For a type check, run `pnpm install --frozen-lockfile` and `pnpm typecheck`.

### How the animations fit

AWTRIX NG keeps the compressed GIF in memory while it plays. The [encoder](src/gif.ts) stores just the rectangle that changed between frames. That keeps each animation under 25 KiB. During a fade, the incoming script shows its first frame until the clock can free the previous GIF.

## License

[MIT + NO CLAUDE (MITNC-1.0)](LICENSE) covers the code, animations and documentation. Copyright © 2026 Drew Hoover.
