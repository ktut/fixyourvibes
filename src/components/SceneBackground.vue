<script>
// Fixed WebGL backdrop. The page tells it which section is in view; the scene
// blends between chapter states. three.js is loaded after first paint, and
// until it is ready (or if WebGL is missing) the page keeps its CSS backdrop.
export default {
  name: 'SceneBackground',
  // `chapter`: hold one view behind the first screen instead of touring them all
  props: { chapter: { type: Number, default: null } },
  emits: ['ready'],
  async mounted() {
    this.alive = true
    const mobile = window.innerWidth < 760 || matchMedia('(pointer: coarse)').matches
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    try {
      const { default: ArchitectureScene } = await import('../scene/ArchitectureScene.js')
      // the scene prints its labels in the site's typeface
      await Promise.all([500, 700].map((w) => document.fonts.load(`${w} 40px "Archivo Variable"`))).catch(() => {})
      if (!this.alive) return
      this.scene = new ArchitectureScene(this.$refs.host, { mobile })
    } catch (error) {
      console.warn('3D backdrop unavailable, using the static one.', error)
      return
    }
    this.maxPr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 1.75)
    this.pr = this.maxPr
    this.onResize()
    this.measure()
    this.p = this.targetP()
    this.shown = Math.round(this.p)
    this.epoch = performance.now()
    this.last = this.epoch
    this.slow = 0
    this.life = 0

    this.canvas = this.scene.renderer.domElement
    this.canvas.addEventListener('webglcontextlost', this.onLost)
    window.addEventListener('resize', this.onResize)
    this.ro = new ResizeObserver(this.measure)
    this.ro.observe(document.body)
    if (!this.reduced) window.addEventListener('pointermove', this.onPointer, { passive: true })
    if (import.meta.env.DEV) window.__scene = this

    this.$emit('ready', true)
    this.raf = requestAnimationFrame(this.tick)
  },
  beforeUnmount() {
    this.alive = false
    this.teardown()
  },
  methods: {
    teardown() {
      cancelAnimationFrame(this.raf)
      window.removeEventListener('resize', this.onResize)
      window.removeEventListener('pointermove', this.onPointer)
      this.ro?.disconnect()
      this.scene?.dispose()
      this.scene = null
    },
    onLost(e) {
      e.preventDefault()
      this.$emit('ready', false)
      this.teardown()
    },
    onPointer(e) {
      this.scene.pointer.tx = (e.clientX / window.innerWidth) * 2 - 1
      this.scene.pointer.ty = (e.clientY / window.innerHeight) * 2 - 1
    },
    onResize() {
      const { clientWidth: w, clientHeight: h } = this.$refs.host
      this.scene.resize(w, h, this.pr)
      this.vh = h
      this.measure()
    },
    // cache where each section sits in the document
    measure() {
      const at = (el) => {
        const r = el.getBoundingClientRect()
        return { top: r.top + window.scrollY, h: r.height }
      }
      const vh = this.vh || window.innerHeight
      const end = document.documentElement.scrollHeight - vh / 2
      this.stops = [...document.querySelectorAll('[data-chapter]')]
        .sort((a, b) => a.dataset.chapter - b.dataset.chapter)
        .map((el) => at(el))
        .map(({ top, h }) => Math.min(top + h / 2, end))
      this.texts = [...document.querySelectorAll('[data-text]')].map((el) => {
        const r = el.getBoundingClientRect()
        return { ...at(el), left: r.left, right: r.right }
      })
      // set by the stylesheet when the copy runs down the left-hand side
      const column = document.querySelector('.about-section [data-text]')
      const beside = getComputedStyle(column).getPropertyValue('--beside').trim() === '1'
      this.scene.column = beside ? (column.getBoundingClientRect().left + column.offsetWidth) / window.innerWidth : 0
      const dusk = document.querySelector('[data-flip="night"]')
      this.dusk = dusk ? at(dusk) : { top: -9 * vh, h: 0 } // already night at the top
      this.dawn = at(document.querySelector('[data-flip="paper"]'))
    },
    targetP() {
      if (this.chapter !== null) return this.chapter
      const y = window.scrollY + this.vh / 2
      const s = this.stops
      if (y <= s[0]) return 0
      for (let i = 1; i < s.length; i++) {
        if (y < s[i]) return i - 1 + (y - s[i - 1]) / Math.max(1, s[i] - s[i - 1])
      }
      return s.length - 1
    },
    syncFlip() {
      const f = this.scene.flip
      const y = window.scrollY
      f.night = (this.dusk.top + this.dusk.h * 0.5 - y) / this.vh
      f.nightSoft = Math.max(0.06, (this.dusk.h * 0.42) / this.vh)
      f.paper = (this.dawn.top + this.dawn.h * 0.5 - y) / this.vh
      f.paperSoft = Math.max(0.06, (this.dawn.h * 0.42) / this.vh)
      const w = window.innerWidth
      const seen = this.texts.filter((t) => t.top - y < this.vh * 1.2 && t.top + t.h - y > -this.vh * 0.2)
      this.scene.finalMat.uniforms.uText.value.forEach((v, i) => {
        const t = seen[i]
        if (t) v.set(t.left / w, (t.top - y) / this.vh, t.right / w, (t.top + t.h - y) / this.vh)
        else v.set(-9, -9, -9, -9)
      })
    },
    tick(now) {
      this.raf = requestAnimationFrame(this.tick)
      const dt = Math.min(0.1, (now - this.last) / 1000)
      this.last = now
      const scene = this.scene
      this.syncFlip()
      const target = this.targetP()
      // counts only visible time, so a background tab doesn't miss the intro
      this.life += dt
      const intro = Math.min(1, this.life / 0.9)
      scene.fade = intro * (2 - intro)
      if (this.chapter !== null) scene.fade *= Math.min(1, Math.max(0, 1.7 - (window.scrollY / this.vh) * 2))
      scene.life = this.reduced ? 1e3 : this.life

      if (this.reduced) {
        // no camera travel: cut between still compositions behind a short dip
        const want = Math.round(target)
        if (want !== this.shown) {
          this.dip = Math.max(0, (this.dip ?? 1) - dt * 5)
          if (this.dip === 0) this.shown = want
        } else this.dip = Math.min(1, (this.dip ?? 1) + dt * 3)
        scene.fade *= this.dip
        scene.render(this.shown, 6.4)
        return
      }
      if (import.meta.env.DEV && this.debug) {
        scene.fade = 1
        scene.life = this.debug.life ?? 1e3
        scene.render(this.debug.p ?? target, this.debug.t)
        return
      }
      this.p += (target - this.p) * (1 - Math.exp(-dt * 4.5))
      scene.render(this.p, (now - this.epoch) / 1000 + 6)
      this.govern(dt)
    },
    // trade resolution for smoothness on slower GPUs
    govern(dt) {
      if (this.last - this.epoch < 2500 || document.hidden || dt >= 0.1) return
      this.avg = (this.avg ?? 0.016) * 0.96 + dt * 0.04
      this.slow = this.avg > 0.0235 ? this.slow + 1 : 0
      if (this.slow > 50 && this.pr > 0.8) {
        this.pr = Math.max(0.8, this.pr * 0.82)
        this.slow = 0
        this.avg = 0.016
        this.onResize()
      }
    }
  }
}
</script>

<template>
  <div ref="host" class="scene" aria-hidden="true"></div>
</template>

<style scoped>
.scene {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100vh;
  height: 100lvh;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
}

.scene :deep(canvas) {
  display: block;
  width: 100%;
  height: 100%;
}
</style>
