import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Points, PlaneGeometry, BufferGeometry,
  InstancedBufferGeometry, BufferAttribute, InstancedBufferAttribute, ShaderMaterial, CanvasTexture,
  WebGLRenderTarget, Matrix4, Vector2, Vector3, Vector4, CustomBlending, AddEquation, OneFactor,
  OneMinusSrcAlphaFactor, NoBlending, DoubleSide, HalfFloatType, LinearFilter,
  LinearMipmapLinearFilter, NoToneMapping
} from 'three'
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js'
import * as art from './art.js'
import * as glsl from './shaders.js'
import { blendChapters, junkPresence } from './chapters.js'

const { PLATE_W, PLATE_D, ART_W, ART_H, PX, mulberry32 } = art

// Top to bottom. J* are the surplus layers that only exist in "The Problem".
const STACK = [
  { real: 0 }, { junk: 'copies' }, { junk: 'abstractions' },
  { real: 1 }, { junk: 'code' }, { junk: 'copies' },
  { real: 2 }, { junk: 'abstractions' }, { junk: 'code' },
  { real: 3 }, { junk: 'copies' },
  { real: 4 }, { junk: 'code' },
  { real: 5 }
]
const REALS = STACK.map((s, i) => (s.real !== undefined ? i : -1)).filter((i) => i >= 0)
const JUNKS = STACK.map((s, i) => (s.junk ? i : -1)).filter((i) => i >= 0)

const lerp = (a, b, t) => a + (b - a) * t
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}

export default class ArchitectureScene {
  constructor(container, { mobile = false } = {}) {
    this.mobile = mobile
    this.container = container
    this.state = {}
    this.time = 0
    this.chapter = 0
    this.pointer = { x: 0, y: 0, tx: 0, ty: 0 }
    this.flip = { night: 2, nightSoft: 0.2, paper: 3, paperSoft: 0.2 }
    this.fade = 1
    this.disposables = []

    const r = (this.renderer = new WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'high-performance' }))
    r.toneMapping = NoToneMapping
    r.autoClear = false
    r.setClearColor(0x000000, 0)
    container.appendChild(r.domElement)

    this.scene = new Scene()
    this.camera = new PerspectiveCamera(30, 1, 0.1, 200)

    // uniforms shared by reference across every material
    this.u = {
      uTime: { value: 0 }, uFocus: { value: 15 }, uAp: { value: 0.5 }, uPx: { value: 1000 },
      uMaxPt: { value: 120 }, uScanY: { value: 0 }, uScanOn: { value: 0 }, uFault: { value: 0 }
    }

    this.buildLayers()
    this.buildFibers()
    this.buildScan()
    this.buildClones()
    this.buildDust()
    this.buildPost()
  }

  track(x) {
    this.disposables.push(x)
    return x
  }

  material(vertexShader, fragmentShader, uniforms = {}, extra = {}) {
    return this.track(new ShaderMaterial({
      vertexShader, fragmentShader,
      uniforms: { ...this.u, ...uniforms },
      transparent: true, depthTest: false, depthWrite: false, side: DoubleSide,
      blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
      ...extra
    }))
  }

  texture(canvas) {
    const t = this.track(new CanvasTexture(canvas))
    t.minFilter = LinearMipmapLinearFilter
    t.magFilter = LinearFilter
    t.anisotropy = Math.min(this.mobile ? 4 : 12, this.renderer.capabilities.getMaxAnisotropy())
    return t
  }

  // ------------------------------------------------------------------ layers
  buildLayers() {
    const draw = [art.drawApp, art.drawComponents, art.drawApi, art.drawServices, art.drawData, art.drawInfra]
    const kits = {}
    const kit = (key, fn, ashCount) => {
      if (!kits[key]) {
        const a = fn()
        kits[key] = { elements: a.elements, geo: this.elementGeometry(a.elements), ash: this.ashGeometry(a, ashCount, key), tex: this.texture(a.cards.canvas), ground: this.texture(a.under.canvas), gScale: a.groundScale }
      }
      return kits[key]
    }
    const junkFns = { copies: art.drawJunkCopies, abstractions: art.drawJunkAbstractions, code: art.drawJunkCode }
    const k = this.mobile ? 0.35 : 1
    const plateGeo = this.plateGeometry(this.mobile ? 4 : 7)
    const brokenApp = this.texture(art.drawApp(true).cards.canvas)
    const rng = mulberry32(99)

    this.layers = STACK.map((def, i) => {
      const isApp = def.real === 0
      const kt = def.junk
        ? kit(def.junk, junkFns[def.junk], Math.round(9000 * k))
        : kit('r' + def.real, () => draw[def.real](false), Math.round((isApp ? 62000 : 5000) * k))
      const own = {
        uErode: { value: 0 }, uSeed: { value: isApp ? 1 : i * 1.37 + 2 }, uGlow: { value: 1 }, uAlpha: { value: 1 }
      }
      const group = new Group()
      const half = new Vector2(PLATE_W / 2, PLATE_D / 2)
      const plate = new Mesh(plateGeo, this.material(glsl.PLATE_VERT, glsl.PLATE_FRAG, { ...own, uHalf: { value: half } }))
      const elU = {
        ...own, uArt: { value: kt.tex }, uArtB: { value: isApp ? brokenApp : kt.tex }, uArtG: { value: kt.ground }, uGScale: { value: kt.gScale },
        uGlitch: { value: 0 }, uBreak: { value: 0 }, uLift: { value: 1 }, uInk: { value: isApp ? 0.82 : 0.72 }
      }
      const els = new Mesh(kt.geo, this.material(glsl.ELEMENT_VERT, glsl.ELEMENT_FRAG, elU))
      const ashU = { ...own, uWind: { value: new Vector3(1, 0.02, 0.34) }, uAsh: { value: 1 }, uReach: { value: 5 } }
      const ash = new Points(kt.ash, this.material(glsl.ASH_VERT, glsl.ASH_FRAG, ashU))
      for (const m of [plate, els, ash]) m.frustumCulled = false
      group.add(plate, els, ash)
      this.scene.add(group)
      return {
        ...def, i, group, plate, els, ash, own, elU, ashU, elements: kt.elements, y: 0,
        // junk is never quite square with the rest of the stack
        skew: def.junk ? [(rng() - 0.5) * 1.9, (rng() - 0.5) * 1.5, (rng() - 0.5) * 0.42, rng() > 0.5 ? 1 : -1] : [0, 0, 0, 1]
      }
    })
    this.realTextures = REALS.map((i) => this.layers[i].elU.uArt.value)
  }

  plateGeometry(shells) {
    // bottom shell first so the lit top face lands last
    const pos = [], shell = [], idx = []
    for (let s = shells - 1; s >= 0; s--) {
      const b = pos.length / 3
      pos.push(-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0)
      for (let k = 0; k < 4; k++) shell.push(s / Math.max(1, shells - 1))
      idx.push(b, b + 1, b + 2, b, b + 2, b + 3)
    }
    const g = this.track(new BufferGeometry())
    g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
    g.setAttribute('aShell', new BufferAttribute(new Float32Array(shell), 1))
    g.setIndex(idx)
    return g
  }

  elementGeometry(elements) {
    const rect = [], a = [], b = []
    // painter's order within a layer: low cards first, each built bottom-up
    ;[...elements].sort((p, q) => p.lift - p.thick - (q.lift - q.thick) || p.z - q.z).forEach((e) => {
      const n = e.thick ? clamp(Math.round(e.thick / (this.mobile ? 0.09 : 0.045)), 2, 16) : 0
      for (let s = n; s >= 0; s--) {
        rect.push(e.x, e.z, e.w, e.h)
        a.push(e.lift, e.thick, e.seed, e.fault)
        b.push(e.r, n ? s / n : 0, e.loose, e.ground)
      }
    })
    const base = new PlaneGeometry(1, 1)
    const g = this.track(new InstancedBufferGeometry())
    g.index = base.index
    g.setAttribute('position', base.attributes.position)
    g.setAttribute('iRect', new InstancedBufferAttribute(new Float32Array(rect), 4))
    g.setAttribute('iA', new InstancedBufferAttribute(new Float32Array(a), 4))
    g.setAttribute('iB', new InstancedBufferAttribute(new Float32Array(b), 4))
    g.instanceCount = rect.length / 4
    return g
  }

  // Sample the artwork itself: bright pixels become the ash the glass sheds
  ashGeometry(a, count, key) {
    const rng = mulberry32(key.length * 977 + count)
    const read = (c) => c.getImageData(0, 0, c.canvas.width, c.canvas.height).data
    const pixels = [read(a.cards), read(a.under)]
    const els = a.elements.filter((e) => e.w * e.h > 0.02)
    const cum = []
    let total = 0
    els.forEach((e) => cum.push((total += Math.min(e.w * e.h, 9) * (e.lift < 0.05 ? 0.3 : 1))))
    const pos = new Float32Array(count * 3), seed = new Float32Array(count * 4), lum = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      let x, z, lift = 0, l = 0.35
      if (rng() < 0.12) {
        // plate rim
        const t = rng() * 2 * (PLATE_W + PLATE_D)
        const top = t < 2 * PLATE_W
        x = top ? (t % PLATE_W) - PLATE_W / 2 : (t > 2 * PLATE_W + PLATE_D ? 1 : -1) * PLATE_W / 2
        z = top ? (t < PLATE_W ? 1 : -1) * PLATE_D / 2 : rng() * PLATE_D - PLATE_D / 2
        l = 0.8
      } else {
        const pick = rng() * total
        const e = els[cum.findIndex((c) => c >= pick)] || els[0]
        for (let tries = 0; tries < 14; tries++) {
          x = e.x + (rng() - 0.5) * e.w
          z = e.z + (rng() - 0.5) * e.h
          const k = e.ground ? a.groundScale : 1
          const px = clamp(Math.floor((x + PLATE_W / 2) * PX * k), 0, ART_W * k - 1)
          const py = clamp(Math.floor((z + PLATE_D / 2) * PX * k), 0, ART_H * k - 1)
          const o = (py * ART_W * k + px) * 4
          const data = pixels[e.ground]
          l = data[o] / 255 + (data[o + 1] / 255) * 1.6
          if (l > 0.22) break
        }
        l = Math.max(l, 0.16)
        lift = e.lift
      }
      pos.set([x, lift, z], i * 3)
      seed.set([rng(), rng(), rng(), rng()], i * 4)
      lum[i] = l
    }
    const g = this.track(new BufferGeometry())
    g.setAttribute('position', new BufferAttribute(pos, 3))
    g.setAttribute('aS', new BufferAttribute(seed, 4))
    g.setAttribute('aLum', new BufferAttribute(lum, 1))
    return g
  }

  // ------------------------------------------------------------------ fibres
  buildFibers() {
    const SEG = this.mobile ? 20 : 40
    const pos = [], idx = []
    for (let i = 0; i <= SEG; i++) {
      pos.push(i / SEG, -1, 0, i / SEG, 1, 0)
      if (i < SEG) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
    }
    this.matrices = STACK.map(() => new Matrix4())
    const shared = { uLM: { value: this.matrices }, uTangle: { value: 0 }, uFlow: { value: 1 }, uAspect: { value: 1 } }
    this.fiberShared = shared
    const rng = mulberry32(2024)
    const vert = glsl.FIBER_VERT.replace('LAYERS', STACK.length)

    const bundle = (from, to, count, junk) => {
      const pick = (l) => {
        const ports = l.elements.filter((e) => e.port)
        const e = ports[Math.floor(rng() * ports.length)]
        return { p: [e.x + (rng() - 0.5) * e.w * 0.7, e.lift, e.z + (rng() - 0.5) * e.h * 0.7], fault: e.fault }
      }
      const p0 = [], p1 = [], f = []
      for (let i = 0; i < count; i++) {
        const a = pick(this.layers[from]), b = pick(this.layers[to])
        a.p[1] -= 0.1
        // looms: several strands share an endpoint
        const strands = 1 + Math.floor(rng() * 3)
        for (let s = 0; s < strands; s++) {
          p0.push(a.p[0] + s * 0.05, a.p[1], a.p[2] + s * 0.03)
          p1.push(b.p[0] + s * 0.05, b.p[1], b.p[2] - s * 0.03)
          f.push(from, to, rng(), (junk ? rng() < 0.4 : a.fault || b.fault) ? 1 : 0)
        }
      }
      const g = this.track(new InstancedBufferGeometry())
      g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
      g.setIndex(idx)
      g.setAttribute('iP0', new InstancedBufferAttribute(new Float32Array(p0), 3))
      g.setAttribute('iP1', new InstancedBufferAttribute(new Float32Array(p1), 3))
      g.setAttribute('iF', new InstancedBufferAttribute(new Float32Array(f), 4))
      g.instanceCount = f.length / 4
      const own = { uAlpha: { value: 1 }, uGlow: { value: 1 } }
      const mesh = new Mesh(g, this.material(vert, glsl.FIBER_FRAG, { ...shared, ...own }))
      mesh.frustumCulled = false
      this.scene.add(mesh)
      return { mesh, own, from, to, junk }
    }

    const k = this.mobile ? 0.5 : 1
    this.fibers = []
    for (let i = 0; i < REALS.length - 1; i++) this.fibers.push(bundle(REALS[i], REALS[i + 1], Math.round(64 * k), false))
    JUNKS.forEach((j) => {
      this.fibers.push(bundle(j - 1, j, Math.round(20 * k), true))
      this.fibers.push(bundle(j, Math.min(STACK.length - 1, j + 2), Math.round(14 * k), true))
    })
  }

  // -------------------------------------------------------------- audit plane
  buildScan() {
    const mat = this.material(glsl.PLATE_VERT, glsl.SCAN_FRAG, {
      uHalf: { value: new Vector2(6.2, 4.3) }, uAlpha: { value: 0 }, uErode: { value: 0 }, uSeed: { value: 0 }, uGlow: { value: 1 }
    })
    this.scan = new Mesh(this.plateGeometry(1), mat)
    this.scan.frustumCulled = false
    this.scene.add(this.scan)
  }

  // --------------------------------------------------------------- scale-out
  buildClones() {
    const SX = 14, SZ = 10.5
    const cells = []
    const R = this.mobile ? 2 : 3
    for (let z = -R - 1; z <= R - 1; z++) {
      for (let x = -R; x <= R; x++) if (x || z) cells.push([x * SX, z * SZ, Math.hypot(x, z)])
    }
    // painter's order for the camera angle used in this chapter
    cells.sort((a, b) => a[0] * 0.48 + a[1] * 0.88 - (b[0] * 0.48 + b[1] * 0.88))
    const far = Math.max(...cells.map((c) => c[2]))
    const rng = mulberry32(5150)
    const data = cells.flatMap(([x, z, d]) => [x, z, rng(), d / far])
    const base = new PlaneGeometry(1, 1)
    this.cloneU = { uClones: { value: 0 }, uSpan: { value: SX * (R * 2 + 1) } }
    this.clones = REALS.map((li, i) => {
      const g = this.track(new InstancedBufferGeometry())
      g.index = base.index
      g.setAttribute('position', base.attributes.position)
      g.setAttribute('iC', new InstancedBufferAttribute(new Float32Array(data), 4))
      g.instanceCount = cells.length
      const own = { uY: { value: 0 }, uArt: { value: this.realTextures[i] } }
      const m = new Mesh(g, this.material(glsl.CLONE_VERT, glsl.CLONE_FRAG, { ...this.cloneU, ...own }))
      m.frustumCulled = false
      this.scene.add(m)
      return { m, own, li }
    })

    const TRAIL = 22
    const N = (this.mobile ? 110 : 420) * TRAIL
    const pos = new Float32Array(N * 3), s = new Float32Array(N * 4), l = new Float32Array(N * 4)
    let alongX, lane, height, phase, speed, id, dir
    for (let i = 0; i < N; i++) {
      if (i % TRAIL === 0) {
        alongX = rng() > 0.45
        lane = Math.floor(rng() * (R * 2 + 2)) - R - 0.5
        height = (rng() - 0.5) * 4.5
        phase = rng(); speed = rng(); id = rng(); dir = rng() > 0.5 ? 1 : -1
      }
      pos[i * 3 + 1] = height
      s.set([phase, speed, id, (i % TRAIL) / TRAIL], i * 4)
      l.set([lane * SX, (lane - (alongX ? 1 : 0)) * SZ, alongX ? 0 : 1, dir], i * 4)
    }
    const g = this.track(new BufferGeometry())
    g.setAttribute('position', new BufferAttribute(pos, 3))
    g.setAttribute('aS', new BufferAttribute(s, 4))
    g.setAttribute('aL', new BufferAttribute(l, 4))
    this.lanes = new Points(g, this.material(glsl.LANE_VERT, glsl.LANE_FRAG, this.cloneU))
    this.lanes.frustumCulled = false
    this.scene.add(this.lanes)
  }

  // ------------------------------------------------------------------- dust
  buildDust() {
    const N = this.mobile ? 700 : 2000
    const rng = mulberry32(31)
    const pos = new Float32Array(N * 3), s = new Float32Array(N * 4)
    for (let i = 0; i < N; i++) {
      pos.set([rng() - 0.5, rng() - 0.5, rng() - 0.5], i * 3)
      s.set([rng(), rng(), rng(), rng()], i * 4)
    }
    const g = this.track(new BufferGeometry())
    g.setAttribute('position', new BufferAttribute(pos, 3))
    g.setAttribute('aS', new BufferAttribute(s, 4))
    this.dustU = { uBox: { value: new Vector3(34, 20, 34) }, uCentre: { value: new Vector3() }, uDust: { value: 1 } }
    this.dust = new Points(g, this.material(glsl.DUST_VERT, glsl.DUST_FRAG, this.dustU))
    this.dust.frustumCulled = false
    this.dust.renderOrder = 1000
    this.scene.add(this.dust)
  }

  // ------------------------------------------------------------------- post
  buildPost() {
    const rt = () => this.track(new WebGLRenderTarget(4, 4, { type: HalfFloatType, depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter }))
    const mat = (fragmentShader, uniforms) => this.track(new ShaderMaterial({ vertexShader: glsl.QUAD_VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false, blending: NoBlending }))
    this.LEVELS = 6
    this.rtScene = rt()
    this.down = Array.from({ length: this.LEVELS }, rt)
    this.up = Array.from({ length: this.LEVELS - 1 }, rt)
    this.downMat = mat(glsl.DOWN_FRAG, { tSrc: { value: null }, uTexel: { value: new Vector2() }, uFirst: { value: 0 } })
    this.upMat = mat(glsl.UP_FRAG, { tSrc: { value: null }, tBase: { value: null }, uTexel: { value: new Vector2() }, uSpread: { value: 0.6 } })
    this.finalMat = mat(glsl.COMPOSITE_FRAG, {
      tScene: { value: null }, tBloom: { value: null }, uRes: { value: new Vector2(1, 1) }, uFlip: { value: new Vector4(2, 0.2, 3, 0.2) },
      uBloom: { value: new Vector2(0.5, 1.7) }, uGlowAt: { value: new Vector2(0.5, 0.5) }, uTime: this.u.uTime, uExposure: { value: 1.15 }, uFade: { value: 1 }
    })
    this.quad = new FullScreenQuad()
  }

  pass(material, target) {
    this.quad.material = material
    this.renderer.setRenderTarget(target)
    this.quad.render(this.renderer)
  }

  resize(w, h, pr) {
    this.w = w
    this.h = h
    this.pr = pr
    this.renderer.setPixelRatio(pr)
    this.renderer.setSize(w, h, false)
    const W = Math.max(2, Math.floor(w * pr)), H = Math.max(2, Math.floor(h * pr))
    this.rtScene.setSize(W, H)
    this.down.forEach((t, i) => t.setSize(Math.max(2, W >> (i + 1)), Math.max(2, H >> (i + 1))))
    this.up.forEach((t, i) => t.setSize(this.down[i].width, this.down[i].height))
    this.camera.aspect = w / h
    this.fiberShared.uAspect.value = w / h
    this.finalMat.uniforms.uRes.value.set(W, H)
    this.u.uMaxPt.value = 130 * pr
    this.H = H
  }

  // ----------------------------------------------------------------- update
  layout(s, p, t) {
    // vertical positions: junk only takes up room in proportion to its presence
    let y = 0, prev = 0
    const n = JUNKS.length
    let j = 0
    for (const l of this.layers) {
      l.presence = l.junk ? junkPresence(p, j++, n) : 1
      const w = l.junk ? 0.72 * l.presence : 1
      if (l.i) y -= s.gap * (prev + w) * 0.5
      l.y = y
      prev = w
    }
    const mid = y / 2
    this.top = -mid
    this.bottom = mid
    for (const l of this.layers) {
      l.y -= mid
      const [kx, kz, kr, side] = l.skew
      const out = l.junk ? 1 - l.presence : 0
      const cutting = p > 2.2 ? 1 : 0
      l.group.position.set(kx + out * out * side * 7 * cutting, l.y + Math.sin(t * 0.5 + l.i * 1.9) * 0.05, kz)
      l.group.rotation.y = kr + Math.sin(t * 0.21 + l.i) * 0.012
      l.group.updateMatrixWorld(true)
      this.matrices[l.i].copy(l.group.matrixWorld)
    }
  }

  update(p, t) {
    const s = blendChapters(p, this.state)
    const u = this.u
    const portrait = this.w / this.h < 0.9
    u.uTime.value = t
    this.layout(s, p, t)
    const H = this.top - this.bottom

    // rack focus: dwell on a tier, then pull to the next
    const tour = [0, 1, 2, 3, 4, 5, 4, 3, 2, 1]
    const step = t / 2.6
    const tier = lerp(tour[Math.floor(step) % 10], tour[(Math.floor(step) + 1) % 10], smooth(0.62, 1, step % 1))
    const focusY = lerp(this.bottom + H * s.focus, this.top - (H * tier) / 5, s.spot)

    // audit plane: down through the stack, hold, repeat
    const cyc = (t / 8.5) % 1
    const scanY = lerp(this.top + 1.0, this.bottom - 0.7, smooth(0.04, 0.8, cyc))
    const scanEnv = smooth(0, 0.05, cyc) * (1 - smooth(0.84, 0.94, cyc))
    u.uScanY.value = lerp(this.top + 6, scanY, s.scan)
    u.uScanOn.value = smooth(0.35, 0.9, s.scan) * lerp(0, 1, cyc < 0.9 ? 1 : 1 - smooth(0.9, 1, cyc))
    u.uFault.value = s.fault * (1 - s.scan * smooth(0.8, 0.9, cyc) * (1 - smooth(0.985, 1, cyc)))

    // camera
    const cam = this.camera
    this.pointer.x += (this.pointer.tx - this.pointer.x) * 0.045
    this.pointer.y += (this.pointer.ty - this.pointer.y) * 0.045
    const az = s.az + Math.sin(t * 0.17) * 0.05 + this.pointer.x * 0.07
    const el = s.el + Math.sin(t * 0.13 + 1) * 0.018 - this.pointer.y * 0.04
    const aspect = this.w / this.h
    const dist = s.dist * (portrait ? 1.72 : Math.max(1, 1.5 / aspect))
    const lookY = this.bottom + H * s.look
    const target = (this._target ||= new Vector3()).set(0, lookY, 0)
    cam.position.set(Math.sin(az) * Math.cos(el) * dist, lookY + Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist)
    cam.lookAt(target)
    cam.updateProjectionMatrix()
    // lens shift keeps perspective straight while moving the subject off-centre
    const sx = portrait ? 0 : s.sx, sy = portrait ? lerp(s.sy, -0.1, 0.35) : s.sy
    cam.projectionMatrix.elements[8] = -sx
    cam.projectionMatrix.elements[9] = -sy
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
    cam.updateMatrixWorld(true)

    const fwd = (this._fwd ||= new Vector3()).copy(target).sub(cam.position).normalize()
    const fp = (this._fp ||= new Vector3()).set(0, focusY, 1.2).sub(cam.position)
    u.uFocus.value = Math.max(2, fp.dot(fwd))
    u.uAp.value = s.ap
    u.uPx.value = this.H / (2 * Math.tan((cam.fov * Math.PI) / 360))

    // layers
    this.layers.forEach((l) => {
      const real = l.real
      const lit = real === undefined ? 1 : lerp(1, lerp(0.3, 1.9, Math.exp(-Math.pow((real - tier) / 0.55, 2))), s.spot)
      l.own.uGlow.value = lit * (l.junk ? 0.62 : 1) * lerp(1, 1.7, s.clones)
      l.own.uAlpha.value = real === undefined ? 1 : lerp(1, lerp(0.42, 1, Math.exp(-Math.pow((real - tier) / 0.6, 2))), s.spot)
      if (l.junk) {
        l.own.uErode.value = (1 - l.presence) * 1.08
        l.group.visible = l.presence > 0.004
        l.ashU.uAsh.value = s.ash
        l.ashU.uReach.value = 4.2
        l.ashU.uWind.value.set(l.skew[3], 0.5, 0.25)
        l.elU.uBreak.value = 0.2 + (1 - l.presence) * 0.5
      } else {
        const breathe = 0.035 * Math.sin(t * 0.55) + 0.02 * Math.sin(t * 1.31)
        const e = real === 0 ? s.erode : s.erode * 0.42
        l.own.uErode.value = e > 0.02 ? e + breathe * Math.min(1, e * 5) : 0
        l.ashU.uAsh.value = s.ash
        l.elU.uBreak.value = real === 0 ? s.loose : s.loose * 0.35
        l.elU.uGlitch.value = real === 0 ? s.glitch : 0
      }
      l.elU.uLift.value = s.lift
      l.ash.visible = l.group.visible && l.own.uErode.value > 0.02
      l.plate.renderOrder = l.group.visible ? 0 : 0
    })

    // painter's order, bottom to top (the camera never drops below the stack)
    const items = this.layers.map((l) => ({ y: l.group.position.y, l }))
    if (s.scan > 0.01) items.push({ y: u.uScanY.value, scan: true })
    items.sort((a, b) => a.y - b.y).forEach((it, i) => {
      if (it.scan) this.scan.renderOrder = i * 10
      else {
        it.l.order = i * 10
        it.l.plate.renderOrder = i * 10
        it.l.els.renderOrder = i * 10 + 1
        it.l.ash.renderOrder = i * 10 + 6
      }
    })
    const near = (real) => (real === undefined ? 0 : Math.exp(-Math.pow((real - tier) / 0.5, 2)))
    this.fibers.forEach((f) => {
      const a = this.layers[f.from], b = this.layers[f.to]
      const vis = Math.min(a.presence, b.presence)
      f.mesh.visible = vis > 0.01
      f.mesh.renderOrder = b.order + 4
      f.own.uAlpha.value = vis * (f.junk ? 0.8 : 1) * lerp(1, 0.16 + 0.84 * Math.max(near(a.real), near(b.real)), s.spot)
      f.own.uGlow.value = Math.max(a.own.uGlow.value, b.own.uGlow.value) * 0.95
    })
    this.fiberShared.uTangle.value = s.tangle
    this.fiberShared.uFlow.value = s.flow

    this.scan.visible = s.scan > 0.01
    this.scan.position.y = u.uScanY.value
    this.scan.material.uniforms.uAlpha.value = smooth(0.3, 0.9, s.scan) * scanEnv

    this.cloneU.uClones.value = s.clones
    this.lanes.visible = s.clones > 0.01
    this.lanes.renderOrder = -5
    this.clones.forEach((c, i) => {
      c.m.visible = s.clones > 0.01
      c.own.uY.value = this.layers[c.li].y
      c.m.renderOrder = -100 + (REALS.length - i)
    })

    const wide = lerp(1, 2.6, s.clones)
    this.dustU.uBox.value.set(34 * wide, 20 * wide, 34 * wide)
    this.dustU.uCentre.value.copy(target).lerp(cam.position, 0.42)
    this.dustU.uDust.value = s.dust

    const f = this.finalMat.uniforms
    f.uFlip.value.set(this.flip.night, this.flip.nightSoft, this.flip.paper, this.flip.paperSoft)
    f.uGlowAt.value.set(0.5 + sx * 0.5, 0.5 + sy * 0.5)
    f.uFade.value = this.fade
  }

  render(p, t) {
    this.update(p, t)
    const r = this.renderer
    r.setRenderTarget(this.rtScene)
    r.clear()
    r.render(this.scene, this.camera)

    let src = this.rtScene
    this.down.forEach((dst, i) => {
      this.downMat.uniforms.tSrc.value = src.texture
      this.downMat.uniforms.uTexel.value.set(1 / src.width, 1 / src.height)
      this.downMat.uniforms.uFirst.value = i === 0 ? 1 : 0
      this.pass(this.downMat, dst)
      src = dst
    })
    for (let i = this.LEVELS - 2; i >= 0; i--) {
      this.upMat.uniforms.tSrc.value = src.texture
      this.upMat.uniforms.tBase.value = this.down[i].texture
      this.upMat.uniforms.uTexel.value.set(1 / src.width, 1 / src.height)
      this.pass(this.upMat, this.up[i])
      src = this.up[i]
    }
    this.finalMat.uniforms.tScene.value = this.rtScene.texture
    this.finalMat.uniforms.tBloom.value = src.texture
    this.pass(this.finalMat, null)
  }

  dispose() {
    this.disposables.forEach((d) => d.dispose())
    this.quad.dispose()
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }
}
