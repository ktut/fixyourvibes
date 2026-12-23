// Artwork printed on each tier of the stack.
//
// Every tier is a 2048px canvas whose colour channels carry meaning rather
// than colour, so the shader can light them independently:
//   R = ink   (linework and text)
//   G = hot   (overdriven highlights that feed the bloom)
//   B = fill  (opaque card backing)
// A second canvas holds whatever is not a top face: containers that sit under
// other cards, and upright "signs" (names printed on fronts and edges).
// Legibility rule: one name per object, nothing decorative that isn't needed.

export const PLATE_W = 10
export const PLATE_D = 6.4
export const ART_W = 2048
export const ART_H = 1408 // 1311px of plate + a label strip in front of it
export const PX = ART_W / PLATE_W
export const SLAB = 0.42 // thickness of a tier; its front edge carries the name

// Each service sits directly above the database it owns and the server below it
export const COLUMNS = [-3.6, -1.2, 1.2, 3.6]

const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'
const SANS = '"Archivo Variable", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'

export function mulberry32(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const channel = (v) => Math.round(Math.min(1, Math.max(0, v)) * 255)
const rgb = (ink, hot = 0, fill = 0) => `rgb(${channel(ink)},${channel(hot)},${channel(fill)})`

class Art {
  constructor(seed) {
    this.cards = this.ctx = this.surface()
    this.under = this.surface()
    this.elements = []
    this.rng = mulberry32(seed)
    this.shelf = { x: 40, y: 40, h: 0 }
  }

  surface() {
    const canvas = document.createElement('canvas')
    canvas.width = ART_W
    canvas.height = ART_H
    const c = canvas.getContext('2d', { willReadFrequently: true })
    c.fillStyle = '#000'
    c.fillRect(0, 0, ART_W, ART_H)
    c.globalCompositeOperation = 'lighter'
    c.lineJoin = c.lineCap = 'round'
    return c
  }

  ground(draw) {
    this.ctx = this.under
    draw()
    this.ctx = this.cards
  }

  push(e) {
    this.elements.push({ r: 0, lift: 0, thick: 0, fault: 0, loose: 0, kind: 0, seed: this.rng(), ax: e.x, az: e.z, ...e })
  }

  // Register a rectangle of the artwork that moves as one piece.
  // thick = extrusion depth in world units, fault = carries a bug
  el(x, y, w, h, o = {}) {
    const z = (y + h / 2) / PX - PLATE_D / 2
    const lift = o.lift ?? 0.14
    const thick = o.thick ?? 0
    this.push({
      x: (x + w / 2) / PX - PLATE_W / 2, z, w: w / PX, h: h / PX, r: (o.r ?? 14) / PX,
      lift, thick, fault: o.fault ? 1 : 0, loose: o.loose ?? 1,
      kind: this.ctx === this.under ? 1 : 0, key: (lift - thick) * 100 + z * 0.1
    })
  }

  // An upright name. wrap = radius of the cylinder it is printed around.
  sign({ x, y, z, w, h, fault = 0, wrap = 0, key }, draw) {
    const pw = w * PX, ph = h * PX, s = this.shelf
    if (s.x + pw > ART_W - 20) Object.assign(s, { x: 40, y: s.y + s.h + 40, h: 0 })
    this.place(s.x, s.y, { x, y, z, w, h, fault, wrap, key }, draw)
    s.x += pw + 40
    s.h = Math.max(s.h, ph)
  }

  place(px, py, { x, y, z, w, h, fault = 0, wrap = 0, key }, draw) {
    this.ground(() => draw(px, py, w * PX, h * PX))
    this.push({
      x, z, w, h, lift: y, thick: wrap, fault, kind: wrap ? 3 : 2, key,
      ax: (px + (w * PX) / 2) / PX - PLATE_W / 2, az: (py + (h * PX) / 2) / PX - PLATE_D / 2
    })
  }

  // The tier's name, on the front edge of its slab
  spine(name, note, faulty = 0) {
    const h = 0.42, w = 4.9, y = -SLAB / 2, z = PLATE_D / 2 + 0.012
    this.place(20, 1318, { x: -2.5, y, z, w, h, key: -1e3 }, (px, py, pw, ph) =>
      this.text(name, px + 34, py + ph / 2 + 2, 60, { ink: 1, hot: 0.12, weight: 750, max: pw - 40 }))
    this.place(1025, 1318, { x: 2.41, y, z, w, h, key: -1e3, fault: faulty }, (px, py, pw, ph) =>
      this.text(note, px + pw - 34, py + ph / 2 + 2, 44, { ink: 0.72, align: 'right', weight: 550, max: pw - 40 }))
  }

  // A solid block standing on the slab, name on its front face
  block(x, z, w, d, height, name, { fault = 0, size = 74, front, top } = {}) {
    const px = (x - w / 2 + PLATE_W / 2) * PX, py = (z - d / 2 + PLATE_D / 2) * PX
    this.box(px + 3, py + 3, w * PX - 6, d * PX - 6, { r: 22, fill: 1, ink: 0.85, hot: 0.06, lw: 5 })
    top?.(px, py, w * PX, d * PX)
    const key = z + d / 2
    this.push({ x, z, w, h: d, r: 22 / PX, lift: height, thick: height, fault, key })
    this.sign({ x, y: height / 2, z: z + d / 2 + 0.012, w: w - 0.1, h: height - 0.06, fault, key: key + 0.01 }, front || ((sx, sy, sw, sh) =>
      this.text(name, sx + sw / 2, sy + sh / 2 + 3, size, { align: 'center', weight: 700, ink: 1, hot: 0.1, max: sw - 24 })))
  }

  box(x, y, w, h, { r = 14, fill = 0, ink = 0, hot = 0, lw = 3 } = {}) {
    const c = this.ctx
    c.beginPath()
    c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2))
    if (fill) {
      c.fillStyle = rgb(0, 0, fill)
      c.fill()
    }
    if (ink || hot) {
      c.strokeStyle = rgb(ink, hot)
      c.lineWidth = lw
      c.stroke()
    }
  }

  solid(x, y, w, h, { r = 6, ink = 0.5, hot = 0 } = {}) {
    const c = this.ctx
    c.beginPath()
    c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2))
    c.fillStyle = rgb(ink, hot)
    c.fill()
  }

  dot(x, y, r, { ink = 0.6, hot = 0, stroke = 0, fill = 0 } = {}) {
    const c = this.ctx
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    if (fill) {
      c.fillStyle = rgb(0, 0, fill)
      c.fill()
    }
    if (stroke) {
      c.strokeStyle = rgb(ink, hot)
      c.lineWidth = stroke
      c.stroke()
    } else if (!fill) {
      c.fillStyle = rgb(ink, hot)
      c.fill()
    }
  }

  text(str, x, y, size, { ink = 0.8, hot = 0, weight = 500, align = 'left', mono = false, max } = {}) {
    const c = this.ctx
    c.font = `${weight} ${weight >= 700 ? 'semi-expanded ' : ''}${size}px ${mono ? MONO : SANS}`
    c.textAlign = align
    c.textBaseline = 'middle'
    c.fillStyle = rgb(ink, hot)
    c.fillText(str, x, y, max)
  }

  line(pts, { ink = 0.5, hot = 0, lw = 3 } = {}) {
    const c = this.ctx
    c.beginPath()
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
    c.strokeStyle = rgb(ink, hot)
    c.lineWidth = lw
    c.stroke()
  }
}

// ---------------------------------------------------------------- frontend

function series(rng, n, a, b, noise) {
  const out = []
  let v = 0
  for (let i = 0; i < n; i++) {
    v = v * 0.72 + (rng() - 0.5) * noise
    const t = i / (n - 1)
    out.push(a + (b - a) * (t * t * 0.7 + t * 0.3) + v)
  }
  return out
}

// centre of the "Ship it" button in plate units: the intro cursor clicks it
export const SHIP = { x: 1874 / PX - PLATE_W / 2, z: 180 / PX - PLATE_D / 2 }

// Which part of the screen calls which service (index into COLUMNS), and
// whether that call is one of the broken ones. Drives the wiring.
const at = (px, py) => [px / PX - PLATE_W / 2, py / PX - PLATE_D / 2]
export const CALLS = [
  { ui: at(190, 196), service: 0 }, // account badge -> Auth
  { ui: at(1874, 182), service: 0 }, // "Ship it" checks permissions -> Auth
  { ui: at(190, 404), service: 1 }, // Customers -> Users
  { ui: at(1200, 344), service: 1, fault: true }, // Active users -> Users
  { ui: at(1757, 716), service: 1 }, // Traffic -> Users
  { ui: at(190, 500), service: 2 }, // Orders -> Orders
  { ui: at(700, 1112), service: 2 }, // order table -> Orders
  { ui: at(1757, 1115), service: 2 }, // order volume -> Orders
  { ui: at(190, 596), service: 3 }, // Billing -> Billing
  { ui: at(644, 344), service: 3 }, // Revenue -> Billing
  { ui: at(1100, 690), service: 3, fault: true } // revenue chart -> Billing
]

// Drawn twice: healthy, and the version production gets.
export function drawApp(broken) {
  const a = new Art(11)

  // browser chrome
  a.box(24, 24, 2000, 88, { r: 22, fill: 1, ink: 0.45 })
  ;[70, 110, 150].forEach((x) => a.dot(x, 68, 12, { ink: 0.7 }))
  a.text(broken ? 'yourapp.com   500' : 'yourapp.com', 1024, 71, 38, { ink: 0.8, align: 'center', weight: 600 })
  a.el(24, 24, 2000, 88, { r: 22, lift: 0.1, thick: 0.05, loose: 0.25 })

  // sidebar
  a.ground(() => {
    a.box(24, 132, 330, 1155, { r: 22, fill: 1, ink: 0.34 })
    a.solid(58, 168, 52, 52, { r: 14, ink: 1, hot: 0.2 })
    a.text('Acme', 130, 196, 46, { weight: 750, ink: 1 })
    a.el(24, 132, 330, 1155, { r: 22, lift: 0.1, loose: 0.3 })
  })
  ;['Overview', 'Customers', 'Orders', 'Billing', 'Settings'].forEach((n, i) => {
    const y = 270 + i * 96
    if (i === 0) a.solid(46, y, 286, 76, { r: 16, ink: 0.025 })
    a.box(46, y, 286, 76, { r: 16, fill: 1 })
    a.text(n, 76, y + 40, 38, { ink: i ? 0.66 : 1, weight: i ? 550 : 700, max: 240 })
    a.el(46, y, 286, 76, { r: 16, lift: 0.2 })
  })

  // header row
  a.text('Dashboard', 392, 184, 66, { weight: 750, ink: 1 })
  a.el(376, 136, 560, 92, { lift: 0.16, loose: 0.5 })
  a.solid(1724, 140, 300, 84, { r: 42, ink: 0.015 })
  a.box(1724, 140, 300, 84, { r: 42, fill: 1, ink: 1, hot: 0.35, lw: 6 })
  a.text(broken ? 'Retry' : 'Ship it', 1874, 184, 44, { weight: 750, ink: 1, hot: 0.2, align: 'center' })
  a.el(1724, 140, 300, 84, { r: 42, lift: 0.34, thick: 0.12 })

  // stat cards
  ;[['Revenue', '$48,200', '$NaN'], ['Active users', '12,481', 'undefined'], ['Uptime', '99.99%', '0%']].forEach(([name, good, bad], i) => {
    const x = 376 + i * 556
    a.box(x, 250, 536, 188, { r: 24, fill: 1, ink: 0.5, lw: 4 })
    a.text(name, x + 36, 298, 36, { ink: 0.6, weight: 550 })
    a.text(broken ? bad : good, x + 36, 376, 86, { weight: 750, ink: 1, hot: 0.18, max: 470 })
    a.el(x, 250, 536, 188, { r: 24, lift: 0.26 + (i % 2) * 0.06, thick: 0.08, fault: i === 1 })
  })

  // main chart
  a.box(376, 462, 1092, 456, { r: 24, fill: 1, ink: 0.45, lw: 4 })
  a.text('Monthly revenue', 412, 516, 38, { ink: 0.72, weight: 600 })
  if (!broken) {
    const main = series(mulberry32(21), 22, 830, 590, 58)
    const pts = main.map((v, k) => [416 + k * 48, v])
    const c = a.ctx
    const grad = c.createLinearGradient(0, 560, 0, 885)
    grad.addColorStop(0, rgb(0.3))
    grad.addColorStop(1, rgb(0))
    c.beginPath()
    c.moveTo(pts[0][0], 885)
    pts.forEach(([x, y]) => c.lineTo(x, y))
    c.lineTo(pts.at(-1)[0], 885)
    c.fillStyle = grad
    c.fill()
    a.line(pts, { ink: 1, hot: 0.7, lw: 9 })
    a.dot(...pts.at(-1), 17, { ink: 1, hot: 0.9 })
  } else {
    a.text('TypeError', 412, 660, 96, { ink: 1, hot: 0.25, weight: 750 })
    a.text('Cannot read properties of undefined', 412, 760, 46, { ink: 0.85, weight: 550, max: 1010 })
  }
  a.el(376, 462, 1092, 456, { r: 24, lift: 0.2, thick: 0.08, fault: 1 })

  // donut
  a.box(1490, 462, 534, 456, { r: 24, fill: 1, ink: 0.45, lw: 4 })
  a.text('Traffic', 1526, 516, 38, { ink: 0.72, weight: 600 })
  {
    const c = a.ctx
    const arcs = broken ? [[0, 6.2, 0.22, 0]] : [[0, 4, 1, 0.4], [4.12, 5.4, 0.55, 0], [5.52, 6.16, 0.3, 0]]
    c.lineCap = 'butt'
    c.lineWidth = 46
    arcs.forEach(([s, e, ink, hot]) => {
      c.beginPath()
      c.arc(1757, 716, 124, s - 1.57, e - 1.57)
      c.strokeStyle = rgb(ink, hot)
      c.stroke()
    })
    c.lineCap = 'round'
    a.text(broken ? '?' : '64%', 1757, 720, 66, { align: 'center', weight: 750, ink: 1 })
  }
  a.el(1490, 462, 534, 456, { r: 24, lift: 0.3, thick: 0.08 })

  // recent orders
  a.ground(() => {
    a.box(376, 942, 1092, 345, { r: 24, fill: 1, ink: 0.4, lw: 4 })
    a.el(376, 942, 1092, 345, { r: 24, lift: 0.12, loose: 0.4 })
  })
  ;[['Ada Lovelace', '$2,400'], ['Grace Hopper', '$1,180'], ['Alan Turing', '$960']].forEach(([n, m], i) => {
    const y = 960 + i * 104
    a.box(394, y, 1056, 96, { r: 16, fill: 1 })
    a.dot(446, y + 48, 24, { ink: 0.5 })
    a.text(broken ? 'null' : n, 496, y + 50, 44, { ink: 0.95, weight: 600 })
    a.text(broken ? '$NaN' : m, 1414, y + 50, 44, { ink: 0.8, align: 'right', weight: 600 })
    a.el(394, y, 1056, 96, { r: 16, lift: 0.24, fault: i === 2 })
  })

  // extruded bar chart
  a.ground(() => {
    a.box(1490, 942, 534, 345, { r: 24, fill: 1, ink: 0.4, lw: 4 })
    a.el(1490, 942, 534, 345, { r: 24, lift: 0.12, loose: 0.4 })
  })
  ;[90, 130, 112, 180, 215, 262].forEach((h, i) => {
    const x = 1528 + i * 78
    a.box(x, 1258 - h, 56, h, { r: 10, fill: 1, ink: 0.85, hot: i > 4 ? 0.4 : 0.05, lw: 5 })
    a.el(x, 1258 - h, 56, h, { r: 10, lift: 0.2 + (h / 262) * 0.42, thick: 0.06 + (h / 262) * 0.42 })
  })
  a.spine('Frontend', 'React')
  return a
}

// ---------------------------------------------------------- API & services

const led = (a) => (px, py, w) => a.dot(px + w - 52, py + 52, 15, { ink: 1, hot: 0.8 })

export function drawServices() {
  const a = new Art(41)
  // requests enter at the front, through one gateway, and fan out to services
  ;['Auth', 'Users', 'Orders', 'Billing'].forEach((n, i) =>
    a.block(COLUMNS[i], -0.7, 2.05, 2.1, 1.05, n, { size: 100, fault: i > 1 ? 1 : 0, top: led(a) }))
  a.block(0, 2.2, 9.25, 1.1, 0.46, 'API gateway', { size: 66 })
  a.spine('API & Services', 'Java  ·  Spring Boot')
  return a
}

// --------------------------------------------------------------- databases

export function drawData() {
  const a = new Art(53)
  ;[['sessions', 'Redis'], ['users', 'Postgres'], ['orders', 'Postgres'], ['payments', 'Postgres']].forEach(([name, engine], i) => {
    const R = 1.02, h = 0.98, z = 1.3, fault = i === 2 ? 1 : 0
    const cx = (COLUMNS[i] + PLATE_W / 2) * PX, cy = (z + PLATE_D / 2) * PX
    a.dot(cx, cy, R * PX - 3, { ink: 0.9, hot: 0.12, stroke: 6, fill: 1 })
    a.text(engine, cx, cy + 4, 70, { align: 'center', weight: 650, ink: 0.8, max: 330 })
    a.push({ x: COLUMNS[i], z, w: R * 2, h: R * 2, r: R, lift: h, thick: h, fault, key: z, rings: true })
    a.sign({ x: COLUMNS[i], y: h * 0.5, z, w: 1.75, h: h * 0.8, wrap: R + 0.012, fault, key: z + 0.01 }, (sx, sy, sw, sh) =>
      a.text(name, sx + sw / 2, sy + sh / 2 + 2, 74, { align: 'center', weight: 700, ink: 1, hot: 0.1, max: sw - 10 }))
  })
  a.spine('Databases', 'Postgres  ·  Redis')
  return a
}

// ----------------------------------------------------------------- hosting

export function drawHosting() {
  const a = new Art(67)
  COLUMNS.forEach((x, i) =>
    a.block(x, 1.2, 2.05, 1.9, 1.15, '', {
      // a rack of three servers
      front: (sx, sy, sw, sh) => {
        for (let k = 0; k < 3; k++) {
          const h = (sh - 24) / 3, y = sy + 12 + k * h
          a.box(sx + 14, y + 6, sw - 28, h - 12, { r: 10, ink: 0.55, lw: 4 })
          a.dot(sx + 48, y + h / 2, 9, { ink: 1, hot: 1 })
          a.dot(sx + 80, y + h / 2, 9, { ink: 1, hot: (i + k) % 3 ? 1 : 0.1 })
          a.solid(sx + sw - 170, y + h / 2 - 5, 120, 10, { ink: 0.5 })
        }
      }
    }))
  a.spine('Hosting', 'AWS  ·  Terraform')
  return a
}

// ------------------------------------------- the layers nobody asked for

export function drawAbstraction() {
  const a = new Art(71)
  a.spine('ServiceManagerFactory', 'only calls the next layer', 1)
  return a
}

export function drawCopies() {
  const a = new Art(83)
  ;['Auth 2', 'Users copy', 'Orders old', 'Billing v3'].forEach((n, i) =>
    a.block(COLUMNS[i], 1.7, 2.05, 1.7, 0.52, n, { size: 64, fault: 1 }))
  a.spine('API & Services (copy)', 'duplicated logic', 1)
  return a
}

export function drawWrapper() {
  const a = new Art(97)
  a.spine('DatabaseHelper_FINAL_v2', 'never used', 1)
  return a
}
