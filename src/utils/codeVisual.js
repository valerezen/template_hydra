import code from "../main.js?raw";

export function codeVisual() {
  const pre = document.createElement("pre");
  pre.textContent = code;
  pre.className = "code-overlay";
  document.body.appendChild(pre);
}
