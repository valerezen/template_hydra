//Pan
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
