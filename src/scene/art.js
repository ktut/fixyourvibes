// Artwork "engraved" on each glass layer of the stack.
//
// Every layer is a 2048px canvas whose colour channels carry meaning rather
// than colour, so the shader can light them independently:
//   R = ink   (ordinary linework and text)
//   G = hot   (overdriven highlights that feed the bloom)
//   B = fill  (smoked-glass card backing)
// Things that sit underneath other elements (trace wiring, container cards) go
// on a second "ground" canvas so nothing is ever sampled twice.
// Alongside the pixels each layer registers its elements (cards, chips,
// racks...) so they can lift, break loose and extrude individually in 3D.

export const PLATE_W = 10
export const PLATE_D = 6.4
export const ART_W = 2048
export const ART_H = 1408 // 1311px of plate + a label strip in front of it
export const PX = ART_W / PLATE_W

const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'
const SANS = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'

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
  constructor(seed, groundScale = 0.5) {
    this.cards = this.ctx = this.surface(1)
    this.under = this.surface(groundScale)
    this.groundScale = groundScale
    this.elements = []
    this.rng = mulberry32(seed)
  }

  surface(scale) {
    const canvas = document.createElement('canvas')
    canvas.width = ART_W * scale
    canvas.height = ART_H * scale
    const c = canvas.getContext('2d', { willReadFrequently: true })
    c.fillStyle = '#000'
    c.fillRect(0, 0, canvas.width, canvas.height)
    c.scale(scale, scale)
    c.globalCompositeOperation = 'lighter'
    c.lineJoin = c.lineCap = 'round'
    return c
  }

  ground(draw) {
    this.ctx = this.under
    draw()
    this.ctx = this.cards
  }

  // Register a rectangle that moves as one piece.
  // thick = extrusion depth in world units, fault = carries a bug
  el(x, y, w, h, o = {}) {
    this.elements.push({
      x: (x + w / 2) / PX - PLATE_W / 2,
      z: (y + h / 2) / PX - PLATE_D / 2,
      w: w / PX,
      h: h / PX,
      r: (o.r ?? 14) / PX,
      lift: o.lift ?? 0.14,
      thick: o.thick ?? 0,
      fault: o.fault ? 1 : 0,
      loose: o.loose ?? 1,
      port: o.port ?? true,
      ground: this.ctx === this.under ? 1 : 0,
      seed: this.rng()
    })
  }

  box(x, y, w, h, { r = 14, fill = 0, ink = 0, hot = 0, lw = 2.5, dash } = {}) {
    const c = this.ctx
    c.beginPath()
    c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2))
    if (fill) {
      c.fillStyle = rgb(0, 0, fill)
      c.fill()
    }
    if (ink || hot) {
      c.setLineDash(dash || [])
      c.strokeStyle = rgb(ink, hot)
      c.lineWidth = lw
      c.stroke()
      c.setLineDash([])
    }
  }

  solid(x, y, w, h, { r = 6, ink = 0.5, hot = 0 } = {}) {
    const c = this.ctx
    c.beginPath()
    c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2))
    c.fillStyle = rgb(ink, hot)
    c.fill()
  }

  dot(x, y, r, { ink = 0.6, hot = 0, stroke = 0 } = {}) {
    const c = this.ctx
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    if (stroke) {
      c.strokeStyle = rgb(ink, hot)
      c.lineWidth = stroke
      c.stroke()
    } else {
      c.fillStyle = rgb(ink, hot)
      c.fill()
    }
  }

  text(str, x, y, size, { ink = 0.8, hot = 0, weight = 500, align = 'left', mono = false, max } = {}) {
    const c = this.ctx
    c.font = `${weight} ${size}px ${mono ? MONO : SANS}`
    c.textAlign = align
    c.textBaseline = 'middle'
    c.fillStyle = rgb(ink, hot)
    c.fillText(str, x, y, max)
  }

  line(pts, { ink = 0.5, hot = 0, lw = 2.5, dash } = {}) {
    const c = this.ctx
    c.beginPath()
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
    c.setLineDash(dash || [])
    c.strokeStyle = rgb(ink, hot)
    c.lineWidth = lw
    c.stroke()
    c.setLineDash([])
  }

  label(num, name, note) {
    this.text(num, 16, 1362, 40, { mono: true, ink: 0.45, weight: 500 })
    this.text(name, 92, 1362, 46, { ink: 0.95, hot: 0.12, weight: 700 })
    this.text(note, 2032, 1362, 32, { mono: true, ink: 0.42, align: 'right' })
    this.el(0, 1326, 2048, 74, { lift: 0, loose: 0, port: false, r: 0 })
  }
}

// ------------------------------------------------------------ 01 the product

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

// Drawn twice: healthy, and the version production gets.
export function drawApp(broken) {
  const a = new Art(11, 1)
  const rng = mulberry32(5)

  // browser chrome
  a.box(24, 24, 2000, 84, { r: 22, fill: 0.9, ink: 0.5 })
  ;[66, 104, 142].forEach((x) => a.dot(x, 66, 11, { ink: 0.75 }))
  a.box(620, 40, 808, 52, { r: 26, fill: 0.2, ink: 0.32, lw: 2 })
  a.text(broken ? 'production/dashboard  500' : 'localhost:3000/dashboard', 1024, 67, 28, {
    mono: true, ink: 0.85, align: 'center'
  })
  a.el(24, 24, 2000, 84, { r: 22, lift: 0.1, thick: 0.05, loose: 0.25, port: false })

  // sidebar
  a.ground(() => {
    a.box(24, 128, 300, 1159, { r: 20, fill: 0.8, ink: 0.38 })
    a.box(56, 162, 48, 48, { r: 12, ink: 0.9, hot: 0.4, lw: 4 })
    a.text('Acme Cloud', 122, 187, 30, { weight: 700, ink: 0.95, max: 184 })
    a.el(24, 128, 300, 1159, { r: 20, lift: 0.1, loose: 0.3, port: false })
  })
  ;['Overview', 'Customers', 'Orders', 'Billing', 'Analytics', 'Team', 'Settings'].forEach((n, i) => {
    const y = 262 + i * 78
    const on = i === 0
    a.box(44, y, 260, 60, { r: 14, fill: on ? 1 : 0.35, ink: on ? 0.75 : 0.12, hot: on ? 0.15 : 0 })
    a.box(62, y + 17, 26, 26, { r: 7, ink: on ? 1 : 0.55, lw: 3 })
    a.text(broken && i === 3 ? '{{ nav.billing }}' : n, 106, y + 31, 27, { ink: on ? 1 : 0.62, max: 188 })
    a.el(44, y, 260, 60, { lift: 0.22, fault: i === 3 })
  })

  // header row
  a.text(broken ? 'Dashboard (1) (copy)' : 'Dashboard', 356, 172, 48, { weight: 750, ink: 1 })
  a.el(346, 132, 620, 82, { lift: 0.16, port: false })
  a.box(1290, 138, 440, 68, { r: 34, fill: 0.7, ink: 0.35 })
  a.text('Search…', 1330, 173, 27, { ink: 0.5 })
  a.el(1290, 138, 440, 68, { r: 34, lift: 0.16 })
  a.box(1754, 138, 270, 68, { r: 34, fill: 1, ink: 1, hot: 0.65, lw: 4 })
  a.text(broken ? 'Retry' : 'Ship it', 1889, 173, 30, { weight: 700, ink: 1, hot: 0.4, align: 'center' })
  a.el(1754, 138, 270, 68, { r: 34, lift: 0.34, thick: 0.1 })

  // stat cards
  const stats = [
    ['Revenue', '$48,200', '$NaN', '+12.4%'],
    ['Active users', '12,481', 'undefined', '+8.1%'],
    ['Conversion', '3.82%', '[object Object]', '+0.6%'],
    ['Uptime', '99.99%', '500', '30 days']
  ]
  stats.forEach(([name, good, bad, delta], i) => {
    const x = 346 + i * 424
    a.box(x, 236, 406, 178, { r: 20, fill: 1, ink: 0.48 })
    a.text(name, x + 30, 276, 26, { ink: 0.6 })
    a.text(broken ? bad : good, x + 30, 334, broken && bad.length > 9 ? 40 : 60, {
      weight: 750, ink: 1, hot: 0.25, mono: broken, max: 346
    })
    a.text(broken ? 'NaN%' : delta, x + 30, 386, 25, { ink: 0.6 })
    const s = series(rng, 14, 26, 6, 9)
    a.line(s.map((v, k) => [x + 220 + k * 12, broken ? 390 : 360 + v]), { ink: 0.8, hot: 0.3, lw: 3 })
    a.el(x, 236, 406, 178, { r: 20, lift: 0.26 + (i % 2) * 0.08, thick: 0.07, fault: i === 1 || i === 3 })
  })

  // main chart
  a.box(346, 438, 1072, 480, { r: 22, fill: 1, ink: 0.42 })
  a.text('Monthly recurring revenue', 380, 482, 28, { ink: 0.75, weight: 600 })
  if (!broken) {
    for (let g = 0; g < 5; g++) a.line([[380, 560 + g * 72], [1384, 560 + g * 72]], { ink: 0.13, lw: 2 })
    const main = series(mulberry32(21), 44, 840, 560, 46)
    const pts = main.map((v, k) => [384 + k * 23.2, v])
    const c = a.ctx
    const grad = c.createLinearGradient(0, 540, 0, 880)
    grad.addColorStop(0, rgb(0.34))
    grad.addColorStop(1, rgb(0))
    c.beginPath()
    c.moveTo(pts[0][0], 880)
    pts.forEach(([x, y]) => c.lineTo(x, y))
    c.lineTo(pts[43][0], 880)
    c.fillStyle = grad
    c.fill()
    a.line(pts, { ink: 1, hot: 0.85, lw: 6 })
    a.dot(pts[43][0], pts[43][1], 13, { ink: 1, hot: 1 })
    a.line(series(mulberry32(8), 44, 860, 720, 26).map((v, k) => [384 + k * 23.2, v]), { ink: 0.45, lw: 3, dash: [10, 12] })
  } else {
    a.text('TypeError: Cannot read properties of', 380, 640, 40, { mono: true, ink: 1, hot: 0.3, weight: 600 })
    a.text("undefined (reading 'map')", 380, 694, 40, { mono: true, ink: 1, hot: 0.3, weight: 600 })
    ;['at Chart.render (Chart.jsx:42)', 'at useEffect (hooks-final-v2.js:9)', 'at <anonymous>'].forEach((t, i) =>
      a.text(t, 380, 766 + i * 42, 27, { mono: true, ink: 0.5 }))
  }
  a.el(346, 438, 1072, 480, { r: 22, lift: 0.2, thick: 0.08, fault: 1 })

  // donut
  a.box(1442, 438, 582, 480, { r: 22, fill: 1, ink: 0.42 })
  a.text('Traffic by source', 1476, 482, 28, { ink: 0.75, weight: 600 })
  {
    const c = a.ctx
    const arcs = broken ? [[0, 0.7, 0.35, 0]] : [[0, 2.7, 1, 0.6], [2.8, 4.5, 0.7, 0], [4.6, 5.5, 0.45, 0], [5.6, 6.2, 0.28, 0]]
    arcs.forEach(([s, e, ink, hot]) => {
      c.beginPath()
      c.arc(1640, 706, 128, s - 1.57, e - 1.57)
      c.strokeStyle = rgb(ink, hot)
      c.lineWidth = 34
      c.lineCap = 'butt'
      c.stroke()
      c.lineCap = 'round'
    })
    a.text(broken ? 'loading…' : '64%', 1640, 708, broken ? 32 : 54, { align: 'center', weight: 700, ink: 1 })
    ;['Direct', 'Search', 'Social', 'Email'].forEach((n, i) => {
      a.solid(1832, 612 + i * 56, 22, 22, { ink: 0.95 - i * 0.2 })
      a.text(broken ? 'null' : n, 1868, 624 + i * 56, 25, { ink: 0.65 })
    })
  }
  a.el(1442, 438, 582, 480, { r: 22, lift: 0.3, thick: 0.08 })

  // table
  a.ground(() => {
    a.box(346, 942, 1072, 345, { r: 22, fill: 0.85, ink: 0.4 })
    a.el(346, 942, 1072, 345, { r: 22, lift: 0.12, loose: 0.4, port: false })
  })
  const people = [['Ada Lovelace', '$2,400', 'Paid'], ['Grace Hopper', '$1,180', 'Paid'], ['Alan Turing', '$960', 'Pending'], ['Linus T.', '$4,020', 'Paid']]
  people.forEach(([n, m, s], i) => {
    const y = 962 + i * 78
    a.box(364, y, 1036, 66, { r: 14, fill: 0.8, ink: 0.16 })
    a.dot(404, y + 33, 18, { ink: 0.75, stroke: 3.5 })
    a.text(broken ? ['null', 'Ada Lovelace', 'Ada Lovelace', 'Ada Lovelace'][i] : n, 444, y + 34, 28, { ink: 0.88 })
    a.text(broken ? '$NaN' : m, 900, y + 34, 28, { mono: true, ink: 0.7 })
    a.box(1216, y + 14, 158, 38, { r: 19, ink: 0.55, hot: s === 'Paid' ? 0.1 : 0, lw: 2 })
    a.text(broken ? 'ERR' : s, 1295, y + 34, 23, { align: 'center', ink: 0.8 })
    a.el(364, y, 1036, 66, { lift: 0.26, fault: i === 2 })
  })

  // extruded bar chart
  a.ground(() => {
    a.box(1442, 942, 582, 345, { r: 22, fill: 0.85, ink: 0.4 })
    a.text('Requests / min', 1476, 984, 26, { ink: 0.7, weight: 600 })
    a.el(1442, 942, 582, 345, { r: 22, lift: 0.12, loose: 0.4, port: false })
  })
  for (let i = 0; i < 9; i++) {
    const h = 46 + rng() * 150 * (0.45 + i / 14)
    a.box(1482 + i * 58, 1258 - h, 40, h, { r: 8, fill: 1, ink: 0.85, hot: i > 6 ? 0.5 : 0.08, lw: 3 })
    a.el(1482 + i * 58, 1258 - h, 40, h, { r: 8, lift: 0.2 + (h / 200) * 0.45, thick: 0.1 + (h / 200) * 0.4, port: false })
  }
  a.label('01', 'Client', 'react / vue')
  return a
}

// ---------------------------------------------------------- 02 component tree

export function drawComponents() {
  const a = new Art(23)
  const nodes = {}
  const node = (id, name, x, y, w = 250, o = {}) => {
    nodes[id] = [x, y, w]
    a.box(x - w / 2, y - 44, w, 88, { r: 16, fill: 1, ink: o.hot ? 0.95 : 0.6, hot: o.hot || 0, lw: o.hot ? 4 : 2.5 })
    a.text(name, x, y + 1, 29, { mono: true, align: 'center', ink: 0.95, hot: o.hot ? 0.25 : 0, max: w - 24 })
    a.el(x - w / 2, y - 44, w, 88, { r: 16, lift: 0.18 + a.rng() * 0.16, thick: 0.08, fault: o.fault })
  }
  const link = (p, q) => {
    const [x1, y1] = nodes[p]
    const [x2, y2] = nodes[q]
    const m = (y1 + y2) / 2
    a.line([[x1, y1 + 46], [x1, m], [x2, m], [x2, y2 - 46]], { ink: 0.42, lw: 3 })
  }
  const tree = [
    ['app', '<App />', 1024, 120, 300, { hot: 0.6 }, null],
    ['router', '<Router>', 420, 350, 250, {}, 'app'],
    ['auth', '<AuthGate>', 1024, 350, 260, { fault: 1 }, 'app'],
    ['store', '<Store>', 1628, 350, 250, {}, 'app'],
    ['nav', '<Sidebar>', 200, 600, 240, {}, 'router'],
    ['page', '<Dashboard>', 640, 600, 280, { hot: 0.4 }, 'router'],
    ['sess', 'useSession()', 1070, 600, 280, {}, 'auth'],
    ['cart', 'useCart()', 1470, 600, 240, { fault: 1 }, 'store'],
    ['cache', 'useQuery()', 1826, 600, 250, {}, 'store'],
    ['stat', '<StatCard>', 230, 860, 250, {}, 'page'],
    ['chart', '<Chart>', 560, 860, 220, { fault: 1 }, 'page'],
    ['table', '<Table>', 870, 860, 220, {}, 'page'],
    ['modal', '<Checkout>', 1470, 860, 260, { hot: 0.35 }, 'cart'],
    ['spark', '<Sparkline>', 230, 1120, 260, {}, 'stat'],
    ['row', '<Row>', 760, 1120, 190, {}, 'table'],
    ['cell', '<Avatar>', 1010, 1120, 210, {}, 'table'],
    ['pay', '<PayButton>', 1470, 1120, 270, {}, 'modal']
  ]
  tree.forEach(([id, , x, y]) => (nodes[id] = [x, y]))
  a.ground(() => {
    tree.forEach((n) => n[6] && link(n[6], n[0]))
    a.el(0, 0, 2048, 1311, { r: 0, lift: 0.02, loose: 0, port: false })
  })
  tree.forEach(([id, name, x, y, w, o]) => node(id, name, x, y, w, o))
  a.label('02', 'Components', 'front-end')
  return a
}

// ------------------------------------------------------------ 03 API gateway

export function drawApi() {
  const a = new Art(37)
  const left = ['GET /users', 'GET /orders', 'POST /checkout', 'PUT /plan', 'POST /login', 'GET /search']
  const right = ['DELETE /session', 'WS /events', 'POST /webhooks', 'GET /invoices', 'PATCH /team', 'GET /health']
  const rowY = (i) => 90 + i * 196
  a.ground(() => {
    left.forEach((_, i) => {
      const y = rowY(i) + 55
      const gy = 500 + i * 62
      a.line([[500, y], [600 + i * 22, y], [600 + i * 22, gy], [760, gy]], { ink: 0.5, lw: 3 })
      a.line([[1548, y], [1448 - i * 22, y], [1448 - i * 22, gy], [1288, gy]], { ink: 0.5, lw: 3 })
    })
    a.el(0, 0, 2048, 1311, { r: 0, lift: 0.02, loose: 0, port: false })
  })
  left.forEach((t, i) => {
    a.box(50, rowY(i), 450, 110, { r: 18, fill: 1, ink: 0.58 })
    a.text(t, 82, rowY(i) + 57, 34, { mono: true, ink: 0.95, weight: 600 })
    a.el(50, rowY(i), 450, 110, { r: 18, lift: 0.2 + a.rng() * 0.12, thick: 0.08, fault: i === 2 || i === 4 })
  })
  right.forEach((t, i) => {
    a.box(1548, rowY(i), 450, 110, { r: 18, fill: 1, ink: 0.58 })
    a.text(t, 1580, rowY(i) + 57, 34, { mono: true, ink: 0.95, weight: 600 })
    a.el(1548, rowY(i), 450, 110, { r: 18, lift: 0.2 + a.rng() * 0.12, thick: 0.08, fault: i === 1 })
  })
  a.box(760, 440, 528, 430, { r: 34, fill: 1, ink: 1, hot: 0.55, lw: 5 })
  a.box(800, 480, 448, 350, { r: 22, ink: 0.4 })
  a.text('API', 1024, 616, 120, { align: 'center', weight: 800, ink: 1, hot: 0.4 })
  a.text('gateway', 1024, 728, 48, { align: 'center', mono: true, ink: 0.8 })
  a.el(760, 440, 528, 430, { r: 34, lift: 0.5, thick: 0.36, loose: 0.3 })
  ;[['rate limit', 560], ['auth', 888], ['cache', 1140]].forEach(([t, x], i) => {
    a.box(x, 1010, 220, 84, { r: 42, fill: 0.9, ink: 0.5 })
    a.text(t, x + 110, 1053, 28, { align: 'center', mono: true, ink: 0.8 })
    a.el(x, 1010, 220, 84, { r: 42, lift: 0.16, fault: i === 1 })
  })
  a.label('03', 'API', 'gateway')
  return a
}

// --------------------------------------------------------------- 04 services

export function drawServices() {
  const a = new Art(41)
  const names = [
    ['auth', 'spring-boot'], ['users', 'spring-boot'], ['billing', 'rails'], ['orders', 'rails'],
    ['search', 'java'], ['email', 'rails'], ['jobs', 'java'], ['webhooks', 'rails']
  ]
  const at = (i) => [70 + (i % 4) * 492, i < 4 ? 80 : 800]
  a.ground(() => {
    names.forEach((_, i) => {
      const [x, y] = at(i)
      const cx = x + 216
      a.line([[cx - 50, i < 4 ? y + 430 : y], [cx - 50, 655]], { ink: 0.5, lw: 3 })
      a.line([[cx + 50, i < 4 ? y + 430 : y], [cx + 50, 655]], { ink: 0.5, lw: 3 })
    })
    a.el(0, 0, 2048, 1311, { r: 0, lift: 0.02, loose: 0, port: false })
  })
  a.box(50, 606, 1948, 98, { r: 49, fill: 1, ink: 0.85, hot: 0.3, lw: 4 })
  a.text('event bus', 1024, 657, 36, { align: 'center', mono: true, ink: 0.95 })
  a.el(50, 606, 1948, 98, { r: 49, lift: 0.14, thick: 0.1, loose: 0.3 })
  names.forEach(([n, tech], i) => {
    const [x, y] = at(i)
    for (let p = 0; p < 9; p++) {
      a.solid(x - 2, y + 40 + p * 42, 24, 12, { ink: 0.6, r: 3 })
      a.solid(x + 410, y + 40 + p * 42, 24, 12, { ink: 0.6, r: 3 })
    }
    a.box(x + 26, y + 6, 380, 418, { r: 28, fill: 1, ink: 0.8, hot: 0.1, lw: 4 })
    a.box(x + 60, y + 42, 312, 210, { r: 16, ink: 0.3 })
    for (let k = 0; k < 6; k++) {
      a.solid(x + 84, y + 70 + k * 28, 60 + a.rng() * 190, 9, { ink: 0.26 + a.rng() * 0.25 })
    }
    a.text(n, x + 60, y + 312, 52, { weight: 750, ink: 1, hot: 0.2 })
    a.text(tech, x + 60, y + 372, 29, { mono: true, ink: 0.58 })
    a.dot(x + 358, y + 372, 12, { ink: 1, hot: 0.9 })
    a.el(x, y, 432, 430, { r: 28, lift: 0.34 + a.rng() * 0.14, thick: 0.26, fault: i === 2 || i === 4 || i === 7 })
  })
  a.label('04', 'Services', 'java · spring boot · rails')
  return a
}

// ------------------------------------------------------------------- 05 data

export function drawData() {
  const a = new Art(53)
  a.ground(() => {
    a.line([[560, 340], [760, 340]], { ink: 0.6, lw: 4, dash: [14, 14] })
    a.line([[330, 570], [330, 800]], { ink: 0.6, lw: 4 })
    a.line([[1260, 340], [1420, 340]], { ink: 0.5, lw: 3 })
    a.line([[560, 980], [840, 980], [840, 560]], { ink: 0.5, lw: 3 })
    a.el(0, 0, 2048, 1311, { r: 0, lift: 0.02, loose: 0, port: false })
  })
  const db = (cx, cy, r, n, sub, thick, fault) => {
    a.dot(cx, cy, r - 4, { ink: 0.95, hot: 0.35, stroke: 6 })
    a.dot(cx, cy, r * 0.82, { ink: 0.3, stroke: 3 })
    const c = a.ctx
    c.beginPath()
    c.arc(cx, cy, r - 4, 0, 7)
    c.fillStyle = rgb(0, 0, 1)
    c.fill()
    a.text(n, cx, cy - 10, r * 0.27, { align: 'center', weight: 750, ink: 1, hot: 0.2 })
    a.text(sub, cx, cy + r * 0.27, r * 0.15, { align: 'center', mono: true, ink: 0.6 })
    a.el(cx - r, cy - r, r * 2, r * 2, { r, lift: thick + 0.06, thick, loose: 0.6, fault })
  }
  db(330, 340, 236, 'postgres', 'primary', 0.95, 1)
  db(1010, 340, 236, 'postgres', 'replica', 0.75)
  db(330, 985, 190, 'redis', 'cache', 0.5)
  const table = (x, y, name, cols, fault) => {
    const h = 84 + cols.length * 56
    a.box(x, y, 540, h, { r: 18, fill: 1, ink: 0.55 })
    a.text(name, x + 28, y + 42, 32, { weight: 700, ink: 1 })
    a.line([[x, y + 78], [x + 540, y + 78]], { ink: 0.4 })
    cols.forEach(([c, t], i) => {
      a.text(c, x + 28, y + 112 + i * 56, 27, { mono: true, ink: 0.8 })
      a.text(t, x + 512, y + 112 + i * 56, 25, { mono: true, ink: 0.42, align: 'right' })
    })
    a.el(x, y, 540, h, { r: 18, lift: 0.22 + a.rng() * 0.15, thick: 0.08, fault })
  }
  table(1420, 70, 'users', [['id', 'uuid'], ['email', 'text'], ['plan_id', 'uuid'], ['created_at', 'timestamptz'], ['role', 'text']])
  table(1420, 520, 'orders', [['id', 'uuid'], ['user_id', 'uuid'], ['total', 'numeric'], ['status', 'enum']], 1)
  table(1420, 910, 'invoices', [['id', 'uuid'], ['order_id', 'uuid'], ['due_at', 'date'], ['paid', 'bool']])
  table(720, 800, 'sessions', [['token', 'text'], ['user_id', 'uuid'], ['ip', 'inet'], ['expires', 'timestamptz'], ['agent', 'text']])
  a.label('05', 'Data', 'postgres · redis')
  return a
}

// --------------------------------------------------------- 06 infrastructure

export function drawInfra() {
  const a = new Art(67)
  a.ground(() => {
    a.box(30, 30, 1988, 1251, { r: 40, ink: 0.55, lw: 4, dash: [22, 18] })
    a.text('vpc 10.0.0.0/16', 70, 82, 32, { mono: true, ink: 0.6 })
    a.text('aws · us-east-1', 1978, 82, 32, { mono: true, ink: 0.6, align: 'right' })
    ;[0, 1, 2].forEach((z) => {
      a.box(80 + z * 640, 330, 600, 900, { r: 28, ink: 0.34, dash: [10, 14] })
      a.text(`zone ${'abc'[z]}`, 112 + z * 640, 1194, 28, { mono: true, ink: 0.5 })
      a.line([[1024, 260], [1024, 296], [380 + z * 640, 296], [380 + z * 640, 330]], { ink: 0.6, lw: 3 })
    })
    a.el(0, 0, 2048, 1311, { r: 0, lift: 0.02, loose: 0, port: false })
  })
  a.box(724, 140, 600, 120, { r: 24, fill: 1, ink: 1, hot: 0.4, lw: 4 })
  a.text('load balancer', 1024, 202, 42, { align: 'center', weight: 700, ink: 1, hot: 0.2 })
  a.el(724, 140, 600, 120, { r: 24, lift: 0.3, thick: 0.2, loose: 0.4 })
  for (let z = 0; z < 3; z++) {
    for (let i = 0; i < 6; i++) {
      const x = 116 + z * 640 + (i % 2) * 272
      const y = 372 + Math.floor(i / 2) * 262
      const h = 0.35 + a.rng() * 0.55
      a.box(x, y, 252, 236, { r: 16, fill: 1, ink: 0.75, lw: 3.5 })
      for (let k = 0; k < 5; k++) {
        a.box(x + 20, y + 22 + k * 40, 212, 28, { r: 6, ink: 0.34, lw: 2 })
        a.dot(x + 38, y + 36 + k * 40, 6, { ink: 1, hot: a.rng() > 0.4 ? 1 : 0 })
        a.solid(x + 58, y + 32 + k * 40, 40 + a.rng() * 110, 8, { ink: 0.42 })
      }
      a.el(x, y, 252, 236, { r: 16, lift: h, thick: h - 0.05, loose: 0.7, fault: (z * 6 + i) % 7 === 3 })
    }
  }
  a.label('06', 'Infrastructure', 'terraform · aws')
  return a
}

// ------------------------------------------- the layers nobody asked for

export function drawJunkAbstractions() {
  const a = new Art(71)
  const names = ['AbstractManagerFactory', 'BaseServiceProviderImpl', 'IHandlerWrapperAdapter', 'HelperUtilsProxy', 'DataManagerManager']
  names.forEach((n, i) => {
    const m = i * 112
    const w = 1960 - m * 2.3
    const h = 1230 - m * 2
    a.box(44 + m * 1.15, 40 + m, w, h, { r: 26, fill: 0.55, ink: 0.7, lw: 4 })
    a.text(n, 84 + m * 1.15, 92 + m, 42, { mono: true, ink: 0.92, weight: 600, max: w - 80 })
    a.el(44 + m * 1.15, 40 + m, w, h, { r: 26, lift: 0.08 + i * 0.13, thick: 0.06, loose: 0.5, fault: i === 4, port: i > 2 })
  })
  a.text('return x', 1024, 668, 66, { mono: true, align: 'center', ink: 1, hot: 0.6, weight: 700 })
  return a
}

export function drawJunkCopies() {
  const a = new Art(83)
  const names = [
    'utils.js', 'utils2.js', 'utils_new.js', 'utils_FINAL.js',
    'utils_FINAL_v2.js', 'helpers.js', 'helpers (copy).js', 'helpers (copy 2).js',
    'api.js', 'apiClient.js', 'api-client-new.js', 'fetchWrapper.js',
    'useData.js', 'useData2.js', 'useDataOld.js', 'DO_NOT_DELETE.js'
  ]
  names.forEach((n, i) => {
    const x = 44 + (i % 4) * 496
    const y = 44 + Math.floor(i / 4) * 312
    a.box(x, y, 468, 282, { r: 20, fill: 1, ink: 0.62, lw: 3 })
    a.text(n, x + 28, y + 50, 34, { mono: true, ink: 0.98, weight: 600, max: 412 })
    // identical contents every time: this is the duplicated logic
    ;[260, 340, 190, 300, 230].forEach((w, k) => a.solid(x + 28 + (k % 3) * 24, y + 100 + k * 34, w, 12, { ink: 0.36 }))
    a.el(x, y, 468, 282, { r: 20, lift: 0.12 + a.rng() * 0.3, thick: 0.07, fault: i % 5 === 2 })
  })
  return a
}

export function drawJunkCode() {
  const a = new Art(97)
  const blocks = [
    [44, 44, 960, 380, ['// TODO: fix later', 'try {', '  await saveOrder(order as any)', '} catch (e) {}', ''], 1],
    [1044, 44, 960, 380, ["const password = 'admin123'", "// don't commit this", 'eval(req.body.code)'], 1],
    [44, 464, 620, 380, ['setTimeout(() => {', '  location.reload()', '}, 5000)'], 0],
    [704, 464, 620, 380, ['if (user) {', '  if (user.user) {', '    if (user.user.id) {'], 0],
    [1364, 464, 640, 380, ["db.query('SELECT *", '  WHERE id=' + "' + id)", '// works on my machine'], 1],
    [44, 884, 960, 380, ['useEffect(() => {', '  setCount(count + 1)', '}, [count])'], 1],
    [1044, 884, 960, 380, ['// generated by AI', '// do not touch', 'export default anything'], 0]
  ]
  blocks.forEach(([x, y, w, h, lines, fault]) => {
    a.box(x, y, w, h, { r: 22, fill: 1, ink: 0.58, lw: 3 })
    lines.forEach((l, i) => a.text(l, x + 36, y + 74 + i * 66, 40, { mono: true, ink: 0.95, weight: 550, max: w - 60 }))
    a.el(x, y, w, h, { r: 22, lift: 0.14 + a.rng() * 0.3, thick: 0.07, fault })
  })
  return a
}
