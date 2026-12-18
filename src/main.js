import Hydra from "hydra-synth";
import { renderGrid } from "./utils/renderGrid.js";
import { codeVisual } from "./utils/codeVisual.js";
import { createStems } from "./utils/stems.js";
import drums from "./assets/sound/wrath-of-god/drums.mp3";
import bass from "./assets/sound/wrath-of-god/bass.mp3";
import vocals from "./assets/sound/wrath-of-god/vocals.mp3";
import other from "./assets/sound/wrath-of-god/other.mp3";

//SETUP
let pixelRatio = window.devicePixelRatio;

const hydra = new Hydra({
  detectAudio: false,
  width: window.innerWidth * pixelRatio,
  height: window.innerHeight * pixelRatio,
});

hydra.canvas.style.width = `${Math.round(window.innerWidth)}px`;
hydra.canvas.style.height = `${Math.round(window.innerHeight)}px`;

await loadScript("extra-shaders/all.js");

const { stems, toggle, setVolume, showHud } = createStems({
  drums,
  bass,
  vocals,
  other,
});

// showHud();

document.addEventListener("keydown", () => {
  if (e.key === " ") {
    // toggle();
  }
});

//HYDRA
osc(20, 0.05, 1).out();

//UTILS

const grid = renderGrid(hydra);
// renderGrid(hydra, { cols: 3 });
grid.hide();

codeVisual();

window.addEventListener("resize", () => {
  pixelRatio = window.devicePixelRatio;
  hydra.width = window.innerWidth * pixelRatio;
  hydra.height = window.innerHeight * pixelRatio;
  hydra.canvas.style.width = `${Math.round(window.innerWidth)}px`;
  hydra.canvas.style.height = `${Math.round(window.innerHeight)}px`;
});
