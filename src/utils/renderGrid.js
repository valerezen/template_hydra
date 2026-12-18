// renderGrid.js
export function renderGrid(hydra, { cols } = {}) {
  const regl = hydra.regl;

  // même shader que render(oX) dans hydra-synth, + un viewport variable
  const drawTex = regl({
    frag: `
      precision ${hydra.precision} float;
      varying vec2 uv;
      uniform sampler2D tex0;
      void main () {
        gl_FragColor = texture2D(tex0, vec2(1.0 - uv.x, uv.y));
      }`,
    vert: `
      precision ${hydra.precision} float;
      attribute vec2 position;
      varying vec2 uv;
      void main () {
        uv = position;
        gl_Position = vec4(1.0 - 2.0 * position, 0, 1);
      }`,
    attributes: {
      position: [
        [-2, 0],
        [0, -2],
        [2, 2],
      ],
    },
    uniforms: { tex0: regl.prop("tex0") },
    viewport: regl.prop("viewport"),
    count: 3,
    depth: { enable: false },
  });

  let enabled = true;

  window.afterUpdate = () => {
    if (!enabled) return;
    const outs = hydra.o;
    const n = outs.length;
    const c = cols ?? Math.ceil(Math.sqrt(n)); // 8 sorties → 3 colonnes
    const r = Math.ceil(n / c);
    const W = hydra.canvas.width;
    const H = hydra.canvas.height;
    const w = Math.floor(W / c);
    const h = Math.floor(H / r);

    regl.clear({ color: [0, 0, 0, 1] }); // cases vides en noir

    outs.forEach((o, i) => {
      const col = i % c;
      const row = Math.floor(i / c);
      drawTex({
        tex0: o.getCurrent(),
        // en WebGL, y part du bas → o0 en haut à gauche, comme la grille d'origine
        viewport: { x: col * w, y: H - (row + 1) * h, width: w, height: h },
      });
    });
  };

  return {
    show: () => (enabled = true),
    hide: () => (enabled = false),
  };
}
