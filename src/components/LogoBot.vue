<script>
// The logo as live SVG. Idle: it blinks, bobs and flicks its antenna, and its
// eyes follow the pointer. Hover: it winds up and tightens a bolt.
// Click: takes you to the contact form.
export default {
  name: 'LogoBot',
  data() {
    return { look: '' }
  },
  mounted() {
    this.still = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!this.still) window.addEventListener('pointermove', this.onPointer, { passive: true })
  },
  beforeUnmount() {
    window.removeEventListener('pointermove', this.onPointer)
  },
  methods: {
    onPointer(e) {
      const r = this.$el.getBoundingClientRect()
      const x = e.clientX - (r.left + r.width * 0.67)
      const y = e.clientY - (r.top + r.height * 0.47)
      const d = Math.hypot(x, y) || 1
      const reach = Math.min(1, d / 160)
      this.look = `translate(${((x / d) * 20 * reach).toFixed(1)}px, ${((y / d) * 15 * reach).toFixed(1)}px)`
    },
    toContact() {
      const target = document.getElementById('contact')
      target.scrollIntoView({ behavior: this.still ? 'auto' : 'smooth', block: 'center' })
      target.focus({ preventScroll: true })
    }
  }
}
</script>

<template>
  <a class="logo" href="#contact" aria-label="Fix Your Vibes: get in touch" @click.prevent="toContact">
    <svg viewBox="0 0 512 512" aria-hidden="true">
      <g class="turn">
        <path d="M327.5 484.7C321.7 482.7 317.1 480.2 312.2 476.3C307.8 472.7 304.4 468.2 189.5 313.8L121.5 222.4L109.7 222.8C44.2 225.2 -3 164 16.5 102.2C17.9 97.7 19.5 94 19.9 94C20.5 94 59 144.8 64 152.1C64.6 152.9 114.8 147.4 116.8 146.2C118.7 145.2 139 97.7 138 96.5C130.9 87.3 95.7 39.4 95.3 38.4C94.9 37.3 96.6 37 104.3 37C168.5 37 213.3 98 193.9 158.8L190.9 168.1L194.6 173.1L198.2 178.1L194.7 185.3C184.4 206.4 178.2 228.8 180 237.8C181.5 244.9 182.2 246.3 187.5 251.9C191.2 255.9 191.8 257.2 192.4 262.6C197.4 308.5 235.1 343.6 295.8 358.9C309.4 362.4 329.3 366 334.6 366C337.9 366 338.7 366.8 357.7 392.2C380 422.2 382.9 427.4 383.7 438.9C385 457.8 375.4 474.2 358.3 482.3C350.4 486 335.1 487.2 327.5 484.7ZM351.1 464.4C360.8 459.4 362.3 446 354.1 437.9C347.4 431.2 338.4 431.4 331.4 438.4C317.8 452 334 473.3 351.1 464.4Z" fill-rule="evenodd" />
        <g class="head">
          <path class="antenna" d="M348 107.6C348 106.8 348.7 106 349.6 105.8C350.6 105.6 352.4 102.2 354.4 96.5L357.7 87.5L355.2 84.3C346.7 72.9 357.6 58 370.5 63.4C379.6 67.3 380.6 81.6 372 86.6L369 88.4L369.7 98.7L370.3 109L359.2 109C350.2 109 348 108.7 348 107.6Z" />
          <path d="M338.5 354C260.4 346.1 210.4 311.1 204.9 260.4C203.8 250 203.7 249.7 200.2 246.6C193.1 240.4 192 238.5 192 232.5C192 222.8 207 185.1 213.4 178.8C216.2 176 217.7 175.6 226.9 174.4C232.2 173.8 232.5 173.5 243.9 162.1C263.6 142.3 280.8 132.6 309 125.3C311.6 124.6 312.7 123.7 313.3 121.5C317.9 105.7 317.8 105.8 347.1 105.4C369.2 105 370 105.1 370 106.9C370 108.5 371.5 109.2 379.3 110.9C398.1 115.2 402 118.6 402 130.7L402 137.5L407.3 140.2C427.9 151 449.7 174.8 460.5 198.2L464.5 206.8L471.2 209.5C474.9 211 479 213.4 480.4 214.9C485 219.8 488.1 237.7 488.1 260C488.2 277.9 487.3 279.9 477.5 285L470.8 288.5L467.6 297C456.5 326.8 428.9 346.3 389 352.6C377.2 354.4 350.5 355.2 338.5 354ZM374.5 317C407.2 314.2 428.1 303.9 436.3 286.7C446 266.2 440.9 228.9 425.1 204.7C391.4 153.3 312 143.7 268.7 185.9C246.1 207.9 232.9 242.5 239.3 263.2C247.6 290.1 290.5 312.2 343.5 316.8C357.4 318.1 362.2 318.1 374.5 317Z" fill-rule="evenodd" />
          <g class="look" :style="{ transform: look }">
            <g class="blink">
              <ellipse class="eye" cx="290.9" cy="232.5" rx="19.3" ry="26.7" transform="rotate(8.5 290.9 232.5)" />
              <ellipse class="eye" cx="391.5" cy="246.8" rx="19.1" ry="26.8" transform="rotate(8.2 391.5 246.8)" />
            </g>
          </g>
        </g>
      </g>
    </svg>
  </a>
</template>

<style lang="scss" scoped>
.logo {
  display: block;
  color: #000;
  border-radius: 12px;

  &:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 6px;
  }
}

svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
  fill: currentColor;
}

.turn {
  transform-origin: 105px 130px; // the jaw: turning around the bolt it grips
}

.head {
  transform-origin: 340px 260px;
  animation: bob 5.2s ease-in-out infinite;
}

.antenna {
  transform-origin: 362px 112px;
  animation: flick 5.2s ease-in-out infinite;
}

.look {
  transition: transform 0.18s ease-out;
}

.blink {
  transform-origin: 340px 240px;
  animation: blink 5.2s linear infinite;
}

.logo:hover .turn,
.logo:focus-visible .turn {
  animation: tighten 1.1s cubic-bezier(0.45, 0, 0.2, 1) infinite;
}

.logo:active svg {
  transform: scale(0.92);
}

@keyframes bob {
  0%, 100% { transform: rotate(0) translateY(0); }
  30% { transform: rotate(-2deg) translateY(-4px); }
  65% { transform: rotate(1.6deg) translateY(-1px); }
}

@keyframes flick {
  0%, 58%, 100% { transform: rotate(0); }
  63% { transform: rotate(-20deg); }
  69% { transform: rotate(15deg); }
  75% { transform: rotate(-9deg); }
  82% { transform: rotate(4deg); }
}

@keyframes blink {
  0%, 55%, 59.5%, 62%, 66%, 100% { transform: scaleY(1); }
  57%, 64% { transform: scaleY(0.08); }
}

@keyframes tighten {
  0%, 100% { transform: rotate(0); }
  40% { transform: rotate(-13deg); }
  70% { transform: rotate(7deg); }
}

@media (prefers-reduced-motion: reduce) {
  .head, .antenna, .blink, .turn { animation: none !important; }
}
</style>
