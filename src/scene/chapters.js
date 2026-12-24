// One row per view; data-chapter on a page section picks its row, and rows no
// section picks are passed through on the way. The scene is always the same object; scrolling
// just blends between these states, so it reverses exactly on the way up.
//
//  az, el     camera orbit (radians)          dist   camera distance
//  look       height it looks at, 0 = bottom layer .. 1 = top layer
//  sx, sy     where the subject sits on screen (-1..1)
//             (after the hero, wide screens override sx to sit beside the text)
//  focus      which layer is sharp, 0..1      ap     aperture (depth of field)
//  gap        spacing between layers          lift   how far cards float off the glass
//  erode      how much of the UI has burned away    ash   particle density
//  glitch     UI flipping to its production-error twin
//  loose      cards tearing off               fault  red bugs visible
//  wires      connections between tiers    flow   request traffic
//  rogue      red shortcuts: the browser bypassing the API
//  spot       rack-focus tour through the tiers      scan  audit plane
//  clones     scaled-out copies               dust   ambient bokeh
export const CHAPTERS = [
  // hero: the demo works. Then it ships. (See INTRO in ArchitectureScene.js)
  { az: -0.3, el: 0.74, dist: 19.5, look: 1, sx: -0.06, sy: -0.63, focus: 1, ap: 0.14, gap: 0.62, lift: 1, erode: 0.42, ash: 0.75, glitch: 0.25, loose: 0.55, fault: 0.5, wires: 0, rogue: 0, flow: 0.8, spot: 0, scan: 0, clones: 0, dust: 0.08 },
  // the reality: orbit past the interface to the system underneath it
  { az: 0.42, el: 0.42, dist: 26, look: 0.6, sx: 0, sy: -0.06, focus: 0.85, ap: 0.24, gap: 2.4, lift: 1, erode: 0.3, ash: 0.8, glitch: 0.4, loose: 0.3, fault: 0.6, wires: 1, rogue: 0, flow: 1, spot: 0, scan: 0, clones: 0, dust: 0.45 },
  // the problem: layers nobody needs, duplicated services, a browser wired to the database
  { az: 0.46, el: 0.42, dist: 30.5, look: 0.5, sx: 0, sy: 0, focus: 0.6, ap: 0.16, gap: 2.25, lift: 1, erode: 0.24, ash: 0.8, glitch: 0.6, loose: 0.2, fault: 1, wires: 1, rogue: 1, flow: 1, spot: 0, scan: 0, clones: 0, dust: 0.4 },
  // the harness: the rules pass over every tier and find what breaks them
  { az: -0.46, el: 0.42, dist: 30.5, look: 0.5, sx: 0, sy: 0, focus: 0.55, ap: 0.16, gap: 2.25, lift: 1, erode: 0.12, ash: 0.5, glitch: 0.3, loose: 0.1, fault: 1, wires: 1, rogue: 1, flow: 1, spot: 0, scan: 1, clones: 0, dust: 0.4 },
  // both jobs: the repairs, as the surplus slides out and burns off
  { az: -0.5, el: 0.44, dist: 27, look: 0.5, sx: 0, sy: 0, focus: 0.6, ap: 0.18, gap: 2.15, lift: 1, erode: 0, ash: 1, glitch: 0, loose: 0, fault: 0.4, wires: 1, rogue: 0, flow: 1, spot: 0, scan: 0, clones: 0, dust: 0.4 },
  // on the way to the team: healthy, rack focus from frontend to hosting
  { az: 0.46, el: 0.46, dist: 26.5, look: 0.5, sx: 0, sy: 0, focus: 0.5, ap: 0.5, gap: 2.75, lift: 1.1, erode: 0, ash: 0, glitch: 0, loose: 0, fault: 0, wires: 1, rogue: 0, flow: 1, spot: 1, scan: 0, clones: 0, dust: 0.5 },
  // why it matters: the engine scales out
  { az: 0.5, el: 0.4, dist: 50, look: 0.5, sx: 0, sy: -0.08, focus: 0.6, ap: 0.4, gap: 1.5, lift: 1, erode: 0, ash: 0, glitch: 0, loose: 0, fault: 0, wires: 1, rogue: 0, flow: 1.4, spot: 0, scan: 0, clones: 1, dust: 0.4 },
  // contact: whole again, back in daylight
  { az: 0.24, el: 0.82, dist: 17, look: 0.9, sx: 0, sy: -0.04, focus: 1, ap: 0.2, gap: 0.62, lift: 0.9, erode: 0, ash: 0, glitch: 0, loose: 0, fault: 0, wires: 0, rogue: 0, flow: 0.8, spot: 0, scan: 0, clones: 0, dust: 0.05 }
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

// Junk layers fade in on the way to the problem and are cut one at a time
// through the repairs. Returns 0..1 for junk layer j of n.
const ramp = (x) => {
  const t = Math.min(1, Math.max(0, x))
  return t * t * (3 - 2 * t)
}
export function junkPresence(p, j, n) {
  const order = ((j * 5) % n) / n
  return ramp((p - 1.25 - order * 0.45) / 0.3) * (1 - ramp((p - 3.45 - order * 0.75) / 0.42))
}
