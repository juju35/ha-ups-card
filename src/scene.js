// ---------------------------------------------------------------------------
// The room of the illustrated header: an office on a stormy day
// ---------------------------------------------------------------------------
import { upsSvg } from "./drawn-ups.js";
import { isOnBattery } from "./ups-state.js";

const sceneR = (x, y, w, h, fill, r = 0, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${r ? ` rx="${r}"` : ""} ${extra}/>`;
const sceneP = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" ${extra}/>`;
const sceneL = (d, stroke, w = 1, extra = "") =>
  `<path d="${d}" stroke="${stroke}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const sceneO = (x, y, r, fill, extra = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const sceneSeq = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const scenePlant = (x, y, s, night) =>
  `<g transform="translate(${x} ${y}) scale(${s})">${sceneP("M0 -10Q-9 -16 -10 -27Q-1 -22 0 -10M0 -10Q9 -15 11 -25Q2 -21 0 -10M0 -10Q-3 -22 1 -33Q5 -22 0 -10M0 -10Q-10 -10 -14 -17Q-5 -18 0 -10M0 -10Q9 -9 14 -15Q6 -17 0 -10", night ? "#2f7a4e" : "#4aa564")}` +
  `${sceneP("M-7 -11H7L5 0H-5Z", night ? "#8a4a2c" : "#d0744a")}${sceneR(-8, -13, 16, 3.2, night ? "#9b5635" : "#e08a5e", 1)}</g>`;
const sceneGlow = (id, x, y, rx, ry, color, o) =>
  `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${o}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient></defs>` +
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`;
const sceneCloud = (x, y, s, fill, line) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g fill="${fill}"><circle cx="-17" cy="0" r="7.5"/><circle cx="-8" cy="-7" r="9.5"/><circle cx="5" cy="-10" r="12"/><circle cx="17" cy="-3" r="9"/><circle cx="25" cy="2" r="5.6"/><rect x="-25" y="-2" width="56" height="9.6" rx="4.8"/></g>` +
  `${sceneL("M-7 3a7 7 0 0 1 9 -5M9 4a8 8 0 0 1 9 -6", line, 1.5, 'opacity=".75"')}</g>`;

// The banner picture, the right end of a 430 × 80 room (viewBox 200 0 230 80): a storm at the window, a lamp that stays
// lit as long as the UPS feeds it, then the card's own UPS (upsSvg, its state and animations), drawn big, standing on
// the 10 px floor strip under the picture, its computer on a small table. On battery the lightning flashes. `uid`
// keeps each card's gradients apart.
export const UPS_SCALE = 0.8;
export const upsScene = (uid, key, pct, night) => {
  const k = (day, dark) => (night ? dark : day);
  const tx = 427 - 121 * UPS_SCALE;
  const ty = 80 - 94 * UPS_SCALE;
  const ups = upsSvg(key, pct).replace("<svg ", '<svg width="124" height="100" ');
  const lit = key !== "offline" && key !== "shutdown" && key !== "unknown";
  const table = ty + 76.5 * UPS_SCALE;
  return `<svg class="scene" viewBox="200 0 230 80" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
    <defs><radialGradient id="uc-shadow-${uid}"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    <linearGradient id="uc-storm-${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${k("#7a8aa3", "#18233a")}"/><stop offset="1" stop-color="${k("#b9c5d4", "#33435f")}"/></linearGradient></defs>
    ${sceneR(228, 6, 60, 46, k("#fff", "#8b95a6"), 1)}${sceneR(231, 9, 54, 40, `url(#uc-storm-${uid})`)}
    <svg x="231" y="9" width="54" height="40" viewBox="231 9 54 40">${sceneL("M240 24l-4 22M252 28l-4 20M272 26l-4 22M282 24l-4 22", "#cfe3f5", 1.1, 'class="uc-rain"')}
      ${sceneCloud(260, 22, 0.9, k("#8493a6", "#3d4c65"), k("#66778c", "#2a374d"))}
      ${sceneP("M262 26l-8 12h6l-4 11l12 -14h-6l5 -9Z", "#ffe14a", `class="uc-bolt${isOnBattery(key) ? " flash" : ""}"`)}</svg>
    ${sceneR(225, 51.5, 66, 2.6, k("#e6e9ee", "#717b8c"), 1)}
    ${scenePlant(256, 80, 0.72, night)}
    ${sceneL("M308 0V9", k("#7b8794", "#aeb8c4"), 1.2)}${lit ? sceneGlow(`uc-lamp-${uid}`, 308, 24, 32, 26, "#ffd257", night ? 0.55 : 0.4) : ""}
    ${sceneP("M295 19q0 -10 13 -10t13 10Z", k("#3b6b9c", "#2f567e"))}${sceneO(308, 19.5, 2.6, lit ? "#fff1b8" : k("#c3ccd6", "#59636f"))}
    <ellipse cx="${(tx + 62 * UPS_SCALE).toFixed(1)}" cy="79.5" rx="32" ry="2.6" fill="url(#uc-shadow-${uid})"/>
    ${sceneR(400, table.toFixed(2), 29, 3, k("#c99a68", "#7a5a40"), 0.8)}${sceneL(`M403.5 ${(table + 3).toFixed(2)}V80M425.5 ${(table + 3).toFixed(2)}V80`, k("#a57a4e", "#5b4130"), 2.6)}
    <g transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${UPS_SCALE})">${ups}</g>
  </svg>`;
};

// The picture fades in right of the header's text, whatever its length and the card's width: --sf0 and --sf1 are where
// the fade starts and ends in the picture. `limit`: the share of the picture the text may cover at most.
export const fitScene = (root, text, limit) => {
  const banner = root?.querySelector?.(".banner");
  const box = banner?.querySelector?.(".scene")?.getBoundingClientRect?.();
  if (!box?.width || !banner.style?.setProperty) return;
  let end = 0;
  for (const n of banner.querySelectorAll(text)) {
    const range = document.createRange();
    range.selectNodeContents(n);
    end = Math.max(end, Math.min(n.getBoundingClientRect().right, range.getBoundingClientRect().right));
  }
  const from = Math.round(Math.min(Math.max(end - box.left - 4, 0), box.width * limit));
  banner.style.setProperty("--sf0", `${from}px`);
  banner.style.setProperty("--sf1", `${from + Math.round(box.width * 0.15)}px`);
};
