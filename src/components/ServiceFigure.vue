<script>
// Small drawings for the service pages, in the line style of the 3D scene.
export default {
  name: 'ServiceFigure',
  props: { kind: { type: String, required: true } },
  data() {
    return { tidy: false }
  },
  mounted() {
    if (this.kind !== 'buttons') return
    // let the mess register for a moment, then tidy it up
    this.seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      this.seen.disconnect()
      this.timer = setTimeout(() => (this.tidy = true), 1400)
    }, { threshold: 0.8 })
    this.seen.observe(this.$el)
  },
  beforeUnmount() {
    this.seen?.disconnect()
    clearTimeout(this.timer)
  }
}
</script>

<template>
  <svg
    v-if="kind === 'track'"
    class="track"
    viewBox="0 0 640 250"
    role="img"
    aria-label="Loose AI-written changes settle onto guidance, which carries them along. A hard stop blocks the one that must not ship."
    data-text
  >
    <g class="deck">
      <path d="M150 200L200 120H610L560 200Z" />
      <path class="side" d="M150 200H560V214H150ZM560 200L610 120V134L560 214Z" />
    </g>
    <g v-for="layer in ['wire', 'pulse']" :key="layer" :class="layer">
      <path pathLength="100" d="M0 60C45 0 80 131 205 131H630" />
      <path pathLength="100" d="M0 172C60 215 85 70 130 112S165 150 200 150H630" />
      <path pathLength="100" d="M0 96C40 150 95 189 170 189H630" />
      <path pathLength="100" class="bad" d="M0 214C70 240 60 90 110 130S145 170 185 170H393" />
    </g>
    <path class="tip" d="M622 125L631 131L622 137M622 144L631 150L622 156M622 183L631 189L622 195" />
    <path class="wall" d="M400 200L450 120V32L400 112Z" />
    <path class="tip bad" d="M384 164L393 170L384 176" />
    <path class="mark bad" d="M414 107L436 125M436 107L414 125" />
    <text x="425" y="20">Hard stop</text>
    <text x="355" y="244">Guidance</text>
  </svg>

  <div v-else class="buttons" :class="{ tidy }" role="img" aria-label="Five mismatched Save buttons become one" data-text>
    <span v-for="n in 5" :key="n">Save</span>
  </div>
</template>

<style lang="scss" scoped>
$ink: #161616;
$fault: #c8320f;

.track {
  display: block;
  width: 100%;
  max-width: 40rem;
  margin-bottom: 3rem;

  path {
    fill: none;
    stroke: $ink;
    stroke-width: 1.75;
    stroke-linejoin: round;
  }

  .deck path {
    fill: #f1f1f1;
  }

  .deck .side {
    fill: #d9d9d9;
  }

  .wall {
    fill: rgba(255, 255, 255, 0.92);
    stroke-width: 3.5;
  }

  .bad {
    stroke: $fault;
  }

  .mark {
    stroke-width: 3.5;
  }

  .pulse path {
    stroke-width: 5;
    stroke-linecap: round;
    stroke-dasharray: 1.5 200;
    stroke-dashoffset: 3;
    animation: travel 4.5s linear infinite;

    &:nth-child(2) {
      animation-delay: -1.3s;
    }

    &:nth-child(3) {
      animation-delay: -3.1s;
    }

    &:nth-child(4) {
      animation-delay: -2.2s;
    }
  }

  text {
    font-size: 18px;
    font-weight: 700;
    text-anchor: middle;
    fill: $ink;

    @media (max-width: 768px) {
      font-size: 27px;
    }
  }
}

@keyframes travel {
  to {
    stroke-dashoffset: -100;
  }
}

.buttons {
  --u: min(1rem, calc((100vw - 3rem) / 25)); // the row fits one line on any phone
  position: relative;
  isolation: isolate;
  height: 4rem;
  margin-bottom: 3rem;

  // the one button they all become
  span {
    position: absolute;
    top: 50%;
    left: 0;
    padding: 0.7em 1.6em;
    font-size: 1.2rem;
    font-weight: 700;
    line-height: 1.4;
    color: #fff;
    background: $ink;
    border: 2px solid $ink;
    border-radius: 6px;
    transform: translateY(-50%);
    transition: all 0.75s cubic-bezier(0.6, 0, 0.2, 1);
  }

  // the rest slide in behind the first, nearest one first, and are gone
  @for $i from 2 through 5 {
    span:nth-child(#{$i}) {
      z-index: -$i;
      transition-delay: #{($i - 2) * 0.12}s;
    }

    &.tidy span:nth-child(#{$i}) {
      visibility: hidden;
    }
  }

  &.tidy span:first-child {
    animation: land 0.45s 0.95s ease-out;
  }

  &:not(.tidy) span {
    &:nth-child(1) {
      padding: 0.35em 0.8em;
      font-size: var(--u);
      font-weight: 400;
      color: $ink;
      background: #e4e4e4;
      border-color: #9a9a9a;
      border-radius: 0;
    }

    &:nth-child(2) {
      left: calc(4.9 * var(--u));
      padding: 0.95em 2em;
      font-size: var(--u);
      background: #2f6fed;
      border-color: #2f6fed;
      border-radius: 40px;
    }

    &:nth-child(3) {
      left: calc(12.2 * var(--u));
      padding: 0.5em 0.9em;
      font-size: calc(0.85 * var(--u));
      letter-spacing: 0.12em;
      color: $fault;
      background: #fff;
      border-color: $fault;
      border-radius: 2px;
    }

    &:nth-child(4) {
      left: calc(16.9 * var(--u));
      padding: 0.6em 0.85em;
      font-size: calc(1.3 * var(--u));
      font-weight: 500;
      background: #1f8a5b;
      border-color: #1f8a5b;
      border-radius: 14px;
    }

    &:nth-child(5) {
      left: calc(22.7 * var(--u));
      padding: 0.2em 0;
      font-size: var(--u);
      font-weight: 400;
      color: #2f6fed;
      background: #fff;
      border-color: transparent transparent #2f6fed;
      border-radius: 0;
    }
  }
}

@keyframes land {
  40% {
    transform: translateY(-50%) scale(1.08);
  }
}

@media (prefers-reduced-motion: reduce) {
  .pulse {
    display: none;
  }

  .buttons span {
    transition: none !important;
    animation: none !important;
  }
}
</style>
