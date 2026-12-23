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
    v-if="kind === 'gates'"
    class="gates"
    viewBox="0 0 640 270"
    role="img"
    aria-label="Guidance straightens out AI-written changes. A hard stop blocks the one that must not ship."
    data-text
  >
    <g v-for="layer in ['wire', 'pulse']" :key="layer" :class="layer">
      <path pathLength="100" d="M0 52C50 -25 95 78 200 78H640" />
      <path pathLength="100" d="M0 150C70 215 95 108 200 108H640" />
      <path pathLength="100" d="M0 92C50 20 105 168 200 168H640" />
      <path pathLength="100" class="bad" d="M0 190C65 250 85 138 200 138H430" />
    </g>
    <path class="soft" d="M178 52L222 26V192L178 218Z" />
    <path class="hard" d="M408 52L452 26V192L408 218Z" />
    <path class="bad mark" d="M421 129L439 147M439 129L421 147" />
    <text x="200" y="256">Guidance</text>
    <text x="430" y="256">Hard stop</text>
  </svg>

  <div v-else class="buttons" :class="{ tidy }" role="img" aria-label="Five mismatched Save buttons become one consistent style" data-text>
    <span v-for="n in 5" :key="n">Save</span>
  </div>
</template>

<style lang="scss" scoped>
$ink: #161616;
$fault: #c8320f;

.gates {
  display: block;
  width: 100%;
  max-width: 40rem;
  margin-bottom: 3rem;
  overflow: visible;

  path {
    fill: none;
    stroke: $ink;
    stroke-width: 1.5;
  }

  .bad {
    stroke: $fault;
  }

  .mark {
    stroke-width: 3;
  }

  .soft {
    fill: rgba(255, 255, 255, 0.7);
    stroke-dasharray: 5 5;
  }

  .hard {
    fill: rgba(255, 255, 255, 0.9);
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
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.9rem;
  align-content: center;
  height: 4rem;
  margin-bottom: 3rem;

  // two rows, and no jump in the text below when they tidy up
  @media (max-width: 560px) {
    height: 8.5rem;
  }

  span {
    padding: 0.7rem 1.4rem;
    font-size: 1rem;
    font-weight: 700;
    line-height: 1.4;
    color: #fff;
    background: $ink;
    border: 2px solid $ink;
    border-radius: 6px;
    transition: all 0.7s cubic-bezier(0.2, 0.8, 0.2, 1);

    @for $i from 1 through 5 {
      &:nth-child(#{$i}) {
        transition-delay: #{($i - 1) * 0.09}s;
      }
    }
  }

  &:not(.tidy) span {
    &:nth-child(1) {
      padding: 0.35rem 0.8rem;
      font-weight: 400;
      color: $ink;
      background: #e4e4e4;
      border-color: #9a9a9a;
      border-radius: 0;
    }

    &:nth-child(2) {
      padding: 0.95rem 2rem;
      background: #2f6fed;
      border-color: #2f6fed;
      border-radius: 40px;
    }

    &:nth-child(3) {
      padding: 0.5rem 0.9rem;
      font-size: 0.85rem;
      letter-spacing: 0.12em;
      color: $fault;
      background: transparent;
      border-color: $fault;
      border-radius: 2px;
    }

    &:nth-child(4) {
      padding: 0.8rem 1.1rem;
      font-size: 1.3rem;
      font-weight: 500;
      background: #1f8a5b;
      border-color: #1f8a5b;
      border-radius: 14px;
    }

    &:nth-child(5) {
      padding: 0.2rem 0;
      font-weight: 400;
      color: #2f6fed;
      background: transparent;
      border-color: transparent transparent #2f6fed;
      border-radius: 0;
    }
  }
}

@media (prefers-reduced-motion: reduce) {
  .pulse {
    display: none;
  }

  .buttons span {
    transition: none;
  }
}
</style>
