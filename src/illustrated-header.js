// ---------------------------------------------------------------------------
// Illustrated header ("banner"): the UPS in an office
// ---------------------------------------------------------------------------
// Night picture: forced by illustration_theme, else Home Assistant's dark theme alone (a light theme keeps the day
// picture after sunset).
export const isNight = (hass, config) => {
  if (config.illustration_theme === "night") return true;
  if (config.illustration_theme === "day") return false;
  return !!hass?.themes?.darkMode;
};

export const BANNER_STYLE = `
  .banner { position: relative; overflow: hidden; height: 90px; --g: 10px; --sw: min(200px, 54cqw);
            background: linear-gradient(rgba(255,255,255,.85), rgba(255,255,255,.85)) 0 calc(100% - 10px) / 100% 6px no-repeat, linear-gradient(#ecf0ea, #d3dcd2); --sky-text: #0d2a45; --sky-muted: #3b5b78; }
  .banner.night { background: linear-gradient(rgba(63,70,86,.8), rgba(63,70,86,.8)) 0 calc(100% - 10px) / 100% 6px no-repeat, linear-gradient(#262f2b, #35413b); --sky-text: #fff; --sky-muted: rgba(255,255,255,.78); }
  .banner .scene { position: absolute; right: 0; bottom: var(--g); height: calc(100% - var(--g)); width: calc(var(--sw) * 1.15); }
  /* The scene fades in right of the text (see fitScene). */
  .banner .scene { -webkit-mask-image: linear-gradient(90deg, transparent var(--sf0, 0px), #000 var(--sf1, 34px)); mask-image: linear-gradient(90deg, transparent var(--sf0, 0px), #000 var(--sf1, 34px)); }
  .banner .ground { position: absolute; left: 0; right: 0; bottom: 0; height: var(--g); background: repeating-linear-gradient(90deg, #c99a6b 0 38px, #b98a5c 38px 40px); box-shadow: inset 0 2px 0 #a97c50; }
  .banner.night .ground { background: repeating-linear-gradient(90deg, #4a3a2c 0 38px, #3e3024 38px 40px); box-shadow: inset 0 2px 0 #5a4634; }
  .uc-rain { opacity: .8; stroke-dasharray: 5 4; animation: uc-rain .6s linear infinite; }
  .uc-bolt { opacity: .9; } .uc-bolt.flash { animation: uc-flash 2.4s linear infinite; }
  @keyframes uc-rain { to { stroke-dashoffset: -9; } }
  @keyframes uc-flash { 0%, 100% { opacity: 1; } 6% { opacity: .1; } 12% { opacity: 1; } 18%, 70% { opacity: .15; } 76% { opacity: 1; } }
  .banner .ups { overflow: visible; }
  .night .ups .case { stroke: #55606e; } .night .ups .edge { fill: #4b5460; }
  /* Title and state on the wall at the left, the scene at the right. */
  .banner .head { position: absolute; z-index: 1; left: 0; top: 0; bottom: var(--g); right: calc(var(--sw) - 60px); display: flex; align-items: center;
                  gap: 10px; padding: 8px 8px 8px 14px; color: var(--sky-text); min-width: 0; }
  .banner .titles { flex: 1 1 auto; min-width: 0; }
  .banner .name { font-size: 16px; font-weight: 500; }
  .banner .sub { font-size: 13px; color: var(--sky-muted); }
  /* The round badge: the MDI UPS icon in the state color, the integration's logo at its bottom right. */
  .banner .type-icon { background: rgba(255,255,255,.62); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--uc-tint) 28%, transparent); }
  .banner .type-icon .icon.type { fill: color-mix(in srgb, var(--uc-tint) 82%, #0d2a45); }
  .banner.night .type-icon { background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.14); }
  .banner.night .type-icon .icon.type { fill: color-mix(in srgb, var(--uc-tint) 75%, #fff); }
  .banner .type-icon .logo { padding: 2px; box-sizing: border-box; box-shadow: 0 0 0 1px rgba(13,42,69,.16), 0 1px 3px rgba(13,42,69,.18); }
  /* The mini card's detail button: a frosted round button in the banner's top-right corner. */
  .banner .zoom { all: unset; position: absolute; z-index: 2; top: 5px; right: 5px; margin: 0; cursor: pointer; width: 24px; height: 24px;
                  border-radius: 50%; display: grid; place-items: center; box-sizing: border-box; color: #33506b; background: rgba(255,255,255,.55);
                  box-shadow: inset 0 0 0 1px rgba(255,255,255,.7); -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px); }
  .banner .zoom .icon { width: 16px; height: 16px; }
  .banner .zoom:hover { background: rgba(255,255,255,.75); color: #33506b; }
  .banner.night .zoom { color: #ffffff; background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.2); }
  .banner.night .zoom:hover { background: rgba(255,255,255,.22); color: #ffffff; }
  .banner .zoom:focus-visible { outline: 2px solid var(--primary-color, #03a9f4); outline-offset: 2px; }
  .banner .head .titles { flex: 1 1 0; min-width: 0; align-self: stretch; display: flex; flex-direction: column; justify-content: center; }
  .tstack { display: flex; flex-direction: column; gap: 1px; align-items: flex-start; min-width: 0; width: 100%; }
  .tstack > * { max-width: 100%; }
  /* The status pill on the banner: the status colour on frosted glass. */
  .banner .chip { display: inline-flex; align-items: center; gap: 4px; flex: 0 0 auto; margin: 0; max-width: 51%; padding: 1px 8px; border-radius: 12px;
                  font-size: 11px; font-weight: 500; line-height: 16px; white-space: nowrap; overflow: hidden; box-sizing: border-box;
                  background: color-mix(in srgb, var(--c, var(--uc-accent)) 18%, rgba(255,255,255,.78)); color: color-mix(in srgb, var(--c, var(--uc-accent)) 45%, #0d2a45); }
  .banner.night .chip { background: color-mix(in srgb, var(--c, var(--uc-accent)) 30%, rgba(8,18,38,.55)); color: color-mix(in srgb, var(--c, var(--uc-accent)) 35%, #ffffff); }
  .banner .chip .dot { width: 7px; height: 7px; border-radius: 50%; flex: none; background: var(--c, var(--uc-accent)); }
  .banner .chip .chip-text { display: inline; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  /* The mini card: the scene steps aside for the detail button in the top-right corner (5 + 24 px), at full size. Narrow card: no room for the scene beside the text, the wall alone stays. */
  .banner:has(> .zoom) .scene { right: 36px; }
  .banner:has(> .zoom) .head { right: calc(var(--sw) - 24px); }
  @container uc-card (max-width: 280px) { .banner .scene { display: none; } .banner .head, .banner:has(> .zoom) .head { right: 30px; } }
`;
