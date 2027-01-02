// ---------------------------------------------------------------------------
// UPS state
// ---------------------------------------------------------------------------

// The UPS state, from a NUT status ("OL CHRG", "OB DISCHRG LB"), its readable form ("Online, Battery Charging"), an
// apcupsd status ("ONLINE", "ONBATT LOWBATT", "COMMLOST") or the words of another sensor ("on battery", "charging").
// Returns { key, flags, onBattery, online, deliberate }: key one of STATES, flags among replace, trim, boost, alarm,
// low, off (NUT OFF: the output is off), nobatt; onBattery / online as the status says them, whatever the key (an
// overload or a forced shutdown on battery is still on battery); deliberate for a calibration or a battery test, which
// run on battery on purpose.
export const STATES = ["online", "charging", "on_battery", "low_battery", "overload", "bypass", "calibrating", "test", "shutdown", "offline", "unknown"];
export const parseStatus = (raw) => {
  const s = ` ${String(raw ?? "").toUpperCase().replace(/[_,;]+/g, " ").replace(/\s+/g, " ").trim()} `;
  const has = (re) => re.test(s);
  const flags = new Set();
  if (has(/ RB | REPLACEBATT | REPLACE/)) flags.add("replace");
  if (has(/ TRIM| TRIMMING/)) flags.add("trim");
  if (has(/ BOOST/)) flags.add("boost");
  if (has(/ ALARM /)) flags.add("alarm");
  if (has(/ NOBATT | NO BATTERY /)) flags.add("nobatt");
  // NUT OFF (readable form "Offline"): the UPS does not feed its outlets, which is not a lost communication.
  if (has(/ OFF /)) flags.add("off");
  const onBattery = has(/ OB | ONBATT | ON BATTERY /);
  const online = has(/ OL | ONLINE | ON LINE | ON MAINS | MAINS /);
  const low = has(/ LB | LOWBATT | LOW BATTERY /);
  if (low) flags.add("low");
  const calibrating = has(/ CAL | CALIBRATION | CALIBRATING /);
  const testing = has(/ TEST | TESTING /);
  let key = "unknown";
  if (has(/ FSD | SHUTTING DOWN | FORCED SHUTDOWN | SHUTDOWN /)) key = "shutdown";
  else if (has(/ OVER | OVERLOAD/)) key = "overload";
  else if (flags.has("off") || (has(/ OFFLINE | COMMLOST | NOCOMM | UNAVAILABLE /) && !online && !onBattery)) key = "offline";
  // A runtime calibration or a battery test runs on battery on purpose (NUT "OB CAL", "OB TEST"): not an outage.
  else if (calibrating) key = "calibrating";
  else if (testing) key = "test";
  else if (onBattery) key = low ? "low_battery" : "on_battery";
  else if (has(/ BYPASS /)) key = "bypass";
  else if (has(/ CHRG | CHARGING /)) key = "charging";
  else if (online || has(/ TRIM| BOOST/)) key = "online";
  return { key, flags, onBattery, online, deliberate: calibrating || testing };
};

// How a status reads for the outage history: true on battery (an overload or a forced shutdown on battery included,
// a calibration or a battery test left out), false on the mains, null when it tells nothing (no communication,
// unknown words): the outage then goes on until a status says the mains is back.
export const statusOnBattery = (raw) => {
  if (["unavailable", "unknown", ""].includes(raw)) return null;
  const p = parseStatus(raw);
  if (p.onBattery || isOnBattery(p.key)) return !p.deliberate;
  if (p.online) return false;
  return p.key === "unknown" || p.key === "offline" || p.key === "shutdown" ? null : false;
};

// State → color class of the dot, chip, header icon and picture.
export const STATE_CLASS = {
  online: "ok",
  charging: "active",
  on_battery: "warn",
  low_battery: "crit",
  overload: "crit",
  bypass: "warn",
  calibrating: "active",
  test: "active",
  shutdown: "crit",
  offline: "crit",
  unknown: "idle",
};
// Every state has its color class.
for (const k of STATES) STATE_CLASS[k] ??= "idle";
export const isOnBattery = (key) => key === "on_battery" || key === "low_battery";

// A status that says the link with the UPS is lost, unlike a shutdown or words the card does not know.
export const statusSilent = (raw) => ["unavailable", "unknown", ""].includes(raw) || (parseStatus(raw).key === "offline" && !parseStatus(raw).flags.has("off"));

// The mains as an independent sensor tells it (`mains_entity`): true when it is gone. « on » is the mains there, but for
// a sensor of a problem.
export const mainsGone = (problem) => (raw) => (raw === "on" ? problem : raw === "off" ? !problem : null);

// The stretches of a history told apart (#48): on battery, and without the link. What is not seen is not counted:
// - on battery again after a silence, it never stopped; back on the mains, it stopped at the latest then: its time is counted
//   up to the silence (`open`: its end is unknown), `back` telling when the mains was seen;
// - found on battery after a silence, its start is unknown (`start` null), its time counted from there.
// Returns { battery, lost }, each [{ start, end, duration }] newest first, `end` null for one still going on.
export const stretchesOf = (points, battery, silent, now) => {
  const out = { battery: [], lost: [] };
  let on = null;
  let lost = null;
  const close = (list, x, end) => x && list.push({ ...x, end, duration: ((end ?? now) - (x.start ?? x.from)) / 1000 });
  for (const p of points) {
    if (!Number.isFinite(p.t)) continue;
    if (silent(p.state)) {
      lost ??= { start: p.t };
      continue;
    }
    const b = battery(p.state);
    const gap = lost;
    close(out.lost, lost, p.t);
    lost = null;
    if (b === null) continue;
    if (b && !on) on = gap ? { start: null, from: p.t } : { start: p.t };
    else if (!b && on) {
      close(out.battery, gap ? { ...on, open: true, back: p.t } : { ...on, back: p.t }, gap ? gap.start : p.t);
      on = null;
    }
  }
  close(out.lost, lost, null);
  // Silent still: on battery when last heard, nothing tells it goes on.
  if (on) close(out.battery, lost ? { ...on, open: true } : on, lost ? lost.start : null);
  return { battery: out.battery.reverse(), lost: out.lost.reverse() };
};

// The rows of the history, newest first: the outages the mains sensor confirms, the stretches on battery it does not (all of
// them without it), and the silences of a minute or more (Home Assistant restarting makes shorter ones).
export const historyRows = ({ battery, lost }, confirmed = []) => {
  const from = (x) => x.start ?? x.from;
  const meets = (a, b) => from(a) < (b.end ?? Number.POSITIVE_INFINITY) && from(b) < (a.end ?? Number.POSITIVE_INFINITY);
  return [
    ...confirmed.map((x) => ({ ...x, kind: "outage" })),
    ...battery.filter((x) => !confirmed.some((o) => meets(x, o))).map((x) => ({ ...x, kind: "battery" })),
    ...lost.filter((x) => x.duration >= 60).map((x) => ({ ...x, kind: "lost" })),
  ].sort((a, b) => from(b) - from(a));
};
