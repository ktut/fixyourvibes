// One row per page section. The scene is always the same object; scrolling
// just blends between these states, so it reverses exactly on the way up.
//
//  az, el     camera orbit (radians)          dist   camera distance
//  look       height it looks at, 0 = bottom layer .. 1 = top layer
//  sx, sy     where the subject sits on screen (-1..1)
//  focus      which layer is sharp, 0..1      ap     aperture (depth of field)
//  gap        spacing between layers          lift   how far cards float off the glass
//  erode      how much of the UI has burned away    ash   particle density
//  glitch     UI flipping to its production-error twin
//  loose      cards tearing off               fault  red bugs visible
//  tangle     spaghetti in the wiring         flow   request traffic
//  spot       rack-focus tour through the tiers      scan  audit plane
//  clones     scaled-out copies               dust   ambient bokeh
export const CHAPTERS = [
  // hero: the demo looks great. It is already coming apart.
  { az: -0.3, el: 0.74, dist: 19.5, look: 1, sx: -0.06, sy: -0.52, focus: 1, ap: 0.2, gap: 0.6, lift: 1, erode: 0.4, ash: 0.75, glitch: 0.3, loose: 0.6, fault: 0.5, tangle: 0.1, flow: 0.8, spot: 0, scan: 0, clones: 0, dust: 0.12 },
  // the reality: orbit past the interface, open up what's underneath
  { az: 0.42, el: 0.36, dist: 25, look: 1, sx: 0, sy: -0.42, focus: 0.8, ap: 0.4, gap: 1.35, lift: 1, erode: 0.3, ash: 0.8, glitch: 0.4, loose: 0.3, fault: 0.6, tangle: 0.3, flow: 1.1, spot: 0, scan: 0, clones: 0, dust: 0.8 },
  // the problem: abstraction layers multiply past the frame, wiring knots, bugs surface
  { az: 0.6, el: 0.52, dist: 31, look: 0.56, sx: -0.4, sy: 0, focus: 0.62, ap: 0.42, gap: 1.6, lift: 1.15, erode: 0.16, ash: 0.9, glitch: 0.8, loose: 0.35, fault: 1, tangle: 0.8, flow: 1.4, spot: 0, scan: 0, clones: 0, dust: 0.7 },
  // the solution: surplus layers slide out and burn off
  { az: -0.52, el: 0.4, dist: 30, look: 0.5, sx: 0.38, sy: 0, focus: 0.6, ap: 0.38, gap: 1.3, lift: 1, erode: 0, ash: 1, glitch: 0, loose: 0, fault: 0.45, tangle: 0.12, flow: 1.1, spot: 0, scan: 0, clones: 0, dust: 0.6 },
  // the team: rack focus, front-end to infrastructure
  { az: 0.46, el: 0.56, dist: 26, look: 0.5, sx: -0.4, sy: 0, focus: 0.5, ap: 0.95, gap: 2.0, lift: 1.3, erode: 0, ash: 0, glitch: 0, loose: 0, fault: 0, tangle: 0, flow: 1.1, spot: 1, scan: 0, clones: 0, dust: 0.8 },
  // the approach: the audit plane traces every tier
  { az: -0.62, el: 0.4, dist: 29, look: 0.5, sx: 0.38, sy: 0, focus: 0.55, ap: 0.36, gap: 1.6, lift: 1.1, erode: 0, ash: 0, glitch: 0, loose: 0, fault: 1, tangle: 0, flow: 0.7, spot: 0, scan: 1, clones: 0, dust: 0.6 },
  // why it matters: the engine scales out
  { az: 0.5, el: 0.36, dist: 52, look: 0.5, sx: -0.3, sy: -0.08, focus: 0.6, ap: 0.42, gap: 1.0, lift: 1, erode: 0, ash: 0, glitch: 0, loose: 0, fault: 0, tangle: 0, flow: 1.8, spot: 0, scan: 0, clones: 1, dust: 0.5 },
  // contact: whole again, back in daylight
  { az: 0.24, el: 0.82, dist: 17, look: 0.9, sx: 0, sy: -0.04, focus: 1, ap: 0.3, gap: 0.5, lift: 0.9, erode: 0, ash: 0, glitch: 0, loose: 0, fault: 0, tangle: 0, flow: 0.8, spot: 0, scan: 0, clones: 0, dust: 0.08 }
]

const KEYS = Object.keys(CHAPTERS[0])

// p = 2.4 means 40% of the way from section 2 to section 3
export function blendChapters(p, out) {
  const last = CHAPTERS.length - 1
  const c = Math.min(last, Math.max(0, p))
  const i = Math.min(last - 1, Math.floor(c))
  let t = c - i
  t = t * t * (3 - 2 * t) // linger on each section, travel between them
  for (const k of KEYS) out[k] = CHAPTERS[i][k] + (CHAPTERS[i + 1][k] - CHAPTERS[i][k]) * t
  return out
}

// Junk layers fade in on the way to "The Problem" and are cut one at a time
// through "Our Solution". Returns 0..1 for junk layer j of n.
const ramp = (x) => {
  const t = Math.min(1, Math.max(0, x))
  return t * t * (3 - 2 * t)
}
export function junkPresence(p, j, n) {
  const order = ((j * 5) % n) / n
  return ramp((p - 1.25 - order * 0.45) / 0.3) * (1 - ramp((p - 2.45 - order * 0.75) / 0.42))
}
