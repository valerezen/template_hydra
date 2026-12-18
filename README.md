# Hydra Visual — Template

Starter template for live visuals with [hydra-synth](https://github.com/hydra-synth/hydra-synth) and Vite.

## Getting started

```bash
npm install
npm run dev
```

Write your sketch in `src/main.js`. The page fully reloads every time a `.js` file is saved.

## Structure

```
src/
  main.js            # setup + your Hydra sketch
  utils/             # helpers (see below)
  assets/sounds/     # audio stems
  css/
public/
  extra-shaders/
    all.js           # extra Hydra functions
    custom.js        # your own functions
```

## Hydra

The canvas fills the window and follows the screen's pixel ratio. Hydra functions are global:

```js
osc(20, 0.05, 1).out();
```

### Extra shaders

`public/extra-shaders/all.js` adds extra functions (`sepia`, `levels`, `monotone`, `hsvshift`, `splitview`…). It is loaded in `main.js`:

```js
await loadScript("extra-shaders/all.js");

osc(10).sepia(0.8).out();
```

### Custom functions

`public/extra-shaders/custom.js` holds your own functions, written with `setFunction`:

```js
setFunction({
  name: "pan",
  type: "coord",
  inputs: [
    { type: "float", name: "x", default: 0 },
    { type: "float", name: "y", default: 0 },
    { type: "float", name: "speedX", default: 0 },
    { type: "float", name: "speedY", default: 0 },
  ],
  glsl: `return _st + vec2(x + time*speedX, y + time*speedY);`,
});
```

```js
await loadScript("extra-shaders/custom.js");

shape(4).pan(0, 0, 0.1, 0).out();
```

## Utils

### `createStems` — audio-reactive stems

Plays several tracks in sync and measures the level of each one.

```js
import { createStems } from "./utils/stems.js";
import drums from "./assets/sounds/my-track/drums.mp3";
import bass from "./assets/sounds/my-track/bass.mp3";

const { stems, toggle, setVolume, showHud } = createStems({ drums, bass });

// Browsers need a user gesture to start audio
document.addEventListener("keydown", (e) => {
  if (e.key === " ") toggle(); // first call starts, then play / pause
});

osc(() => 10 + stems.drums.norm * 50).out();
```

- `stems.<name>.norm` — level from 0 to 1 (relative to the track's recent peak)
- `stems.<name>.level` — raw smoothed level
- `setVolume("bass", 0)` — mutes a track, it still drives the visuals
- `showHud()` — shows a level meter for each track

Options: `createStems(urls, { loop: true, smoothing: 0.25 })`.

### `renderGrid` — see all outputs

Shows every output (`o0`, `o1`, …) side by side in a grid.

```js
import { renderGrid } from "./utils/renderGrid.js";

const grid = renderGrid(hydra); // or renderGrid(hydra, { cols: 3 })
grid.hide();
grid.show();
```

### `codeVisual` — code overlay

Displays the source of `main.js` on top of the visuals.

```js
import { codeVisual } from "./utils/codeVisual.js";

codeVisual();
```
