// stems.js — lit plusieurs pistes séparées en parfaite synchro
// et mesure le niveau de chacune pour piloter des visuels.
//
// Graphe audio, pour chaque piste :
//   source ──┬──> analyser            (mesure le niveau, même si la piste est muette)
//            └──> gain ──> haut-parleurs   (volume audible)

export function createStems(urls, { loop = true, smoothing = 0.25 } = {}) {
  const stems = {};
  for (const [name, url] of Object.entries(urls)) {
    stems[name] = {
      level: 0, // niveau lissé (RMS), en pratique ~0 → 0.4
      norm: 0, // niveau normalisé 0 → 1 (relatif au pic récent de la piste)
      peak: 0.01,
      volume: 1,
      // on télécharge tout de suite (pas besoin d'attendre un clic pour ça)
      raw: fetch(url).then((r) => r.arrayBuffer()),
    };
  }

  let ctx = null;
  let started = false;

  // Le navigateur n'autorise le son qu'après un geste de l'utilisateur :
  // l'AudioContext est donc créé au premier appel de toggle().
  async function start() {
    ctx = new AudioContext();
    await Promise.all(
      Object.values(stems).map(async (s) => {
        s.buffer = await ctx.decodeAudioData(await s.raw);
        s.analyser = ctx.createAnalyser();
        s.analyser.fftSize = 1024;
        s.data = new Float32Array(s.analyser.fftSize);
        s.gain = ctx.createGain();
        s.gain.gain.value = s.volume;
        s.gain.connect(ctx.destination);
      }),
    );

    // toutes les pistes démarrent au même instant → synchro parfaite
    const t = ctx.currentTime + 0.1;
    for (const s of Object.values(stems)) {
      const src = ctx.createBufferSource();
      src.buffer = s.buffer;
      src.loop = loop;
      src.connect(s.analyser);
      src.connect(s.gain);
      src.start(t);
    }
    update();
  }

  function update() {
    for (const s of Object.values(stems)) {
      s.analyser.getFloatTimeDomainData(s.data);
      let sum = 0;
      for (const v of s.data) sum += v * v;
      const rms = Math.sqrt(sum / s.data.length);

      s.level += (rms - s.level) * smoothing;
      // pic qui redescend lentement → norm s'adapte à chaque piste
      s.peak = Math.max(s.level, s.peak * 0.999, 0.01);
      s.norm = s.level / s.peak;
    }
    requestAnimationFrame(update);
  }

  // 1er appel : charge et lance. Ensuite : pause / reprise (toutes les pistes ensemble).
  async function toggle() {
    if (!started) {
      started = true;
      return start();
    }
    if (ctx.state === "running") ctx.suspend();
    else ctx.resume();
  }

  // volume audible d'une piste (0 = muette, mais elle pilote toujours les visuels)
  function setVolume(name, v) {
    const s = stems[name];
    s.volume = v;
    if (s.gain) s.gain.gain.value = v;
  }

  function showHud() {
    const hud = document.createElement("div");
    hud.style.cssText =
      "position:fixed;right:10px;bottom:10px;z-index:10000;display:flex;gap:8px;font:11px monospace;color:#fff;background:#0008;padding:6px;";
    document.body.appendChild(hud);

    // une colonne par piste : valeur en haut, barre qui monte, nom en bas
    // (créées une seule fois, puis on ne met à jour que la hauteur et le texte)
    const cols = Object.entries(stems).map(([name, s]) => {
      const col = document.createElement("div");
      col.style.cssText =
        "display:flex;flex-direction:column;align-items:center;gap:4px;";
      col.innerHTML = `
        <span class="val"></span>
        <div style="width:12px;height:100px;background:#fff2;display:flex;align-items:flex-end">
          <div class="bar" style="width:100%;background:#0f0"></div>
        </div>
        <span>${name}</span>`;
      hud.appendChild(col);
      return { s, bar: col.querySelector(".bar"), val: col.querySelector(".val") };
    });

    (function drawHud() {
      for (const { s, bar, val } of cols) {
        bar.style.height = `${s.norm * 100}%`;
        val.textContent = s.norm.toFixed(2);
      }
      requestAnimationFrame(drawHud);
    })();
  }

  return { stems, toggle, setVolume, showHud };
}
