<script>
// Logo on the left, a small menu on the right. Both take the tone of the page
// behind them and step aside where copy passes underneath.
import LogoBot from './LogoBot.vue'
import { services } from '../services.js'

export default {
  name: 'SiteHeader',
  components: { LogoBot },
  props: { path: { type: String, default: '/' } },
  data() {
    return {
      services,
      open: false,
      hidden: { logo: false, nav: false },
      night: this.path !== '/' // service pages open on dark
    }
  },
  mounted() {
    window.addEventListener('scroll', this.update, { passive: true })
    window.addEventListener('resize', this.update)
    document.addEventListener('pointerdown', this.onOutside)
    this.update()
  },
  beforeUnmount() {
    window.removeEventListener('scroll', this.update)
    window.removeEventListener('resize', this.update)
    document.removeEventListener('pointerdown', this.onOutside)
  },
  methods: {
    update() {
      const middle = (el) => {
        const r = el.getBoundingClientRect()
        return r.top + r.height / 2
      }
      const copy = [...document.querySelectorAll('[data-text]')].map((el) => el.getBoundingClientRect())
      const covered = (el) => {
        const b = el.getBoundingClientRect()
        return copy.some((r) => r.top < b.bottom + 8 && r.bottom > b.top - 8 && r.left < b.right && r.right > b.left)
      }
      this.hidden = { logo: covered(this.$refs.logo.$el), nav: covered(this.$refs.nav) }
      const y = middle(this.$refs.logo.$el)
      const dusk = document.querySelector('[data-flip="night"]')
      this.night = (!dusk || y > middle(dusk)) && y < middle(document.querySelector('[data-flip="paper"]'))
    },
    onOutside(e) {
      if (!this.$refs.nav.contains(e.target)) this.open = false
    },
    onFocusOut(e) {
      if (e.relatedTarget && !this.$refs.nav.contains(e.relatedTarget)) this.open = false
    },
    close() {
      this.open = false
      this.$refs.toggle.focus()
    }
  }
}
</script>

<template>
  <header class="site-header">
    <LogoBot ref="logo" class="logo" :class="{ night, hidden: hidden.logo }" />
    <nav
      ref="nav"
      class="menu"
      :class="{ night, hidden: hidden.nav && !open }"
      aria-label="Main"
      @focusout="onFocusOut"
      @keydown.esc="close"
    >
      <a v-if="path !== '/'" href="/">Home</a>
      <button ref="toggle" type="button" :aria-expanded="open" aria-controls="services-menu" @click="open = !open">
        Services
      </button>
      <ul v-show="open" id="services-menu">
        <li v-for="s in services" :key="s.path">
          <a :href="s.path" :aria-current="s.path === path ? 'page' : null">{{ s.nav }}</a>
        </li>
      </ul>
    </nav>
  </header>
</template>

<style lang="scss">
.logo,
.menu {
  position: fixed;
  z-index: 1000;
  transition: color 0.3s ease, opacity 0.2s ease, visibility 0.2s;

  &.night {
    color: #fff;
  }

  &.hidden {
    opacity: 0;
    visibility: hidden;
  }
}

.logo {
  top: 2rem;
  left: 2rem;
  width: 60px;
  height: 60px;
  cursor: pointer;

  @media (max-width: 768px) {
    top: 1.5rem;
    left: 1.5rem;
    width: 50px;
    height: 50px;
  }
}

.menu {
  top: 2.1rem;
  right: 2rem;
  display: flex;
  gap: 0.5rem;
  color: #333;

  @media (max-width: 768px) {
    top: 1.6rem;
    right: 1rem;
  }

  > a,
  > button {
    padding: 0.6rem 0.5rem;
    font: inherit;
    font-size: 0.95rem;
    line-height: 1.4;
    color: inherit;
    text-decoration: none;
    background: none;
    border: 0;
    cursor: pointer;

    &:hover {
      text-decoration: underline;
      text-underline-offset: 0.3em;
    }
  }

  a:focus-visible,
  button:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 2px;
    border-radius: 3px;
  }

  ul {
    position: absolute;
    top: 100%;
    right: 0;
    margin: 0.25rem 0 0;
    padding: 0.5rem;
    list-style: none;
    white-space: nowrap;
    background: #fff;
    border: 1px solid #d5d5d5;
    border-radius: 8px;
  }

  li a {
    display: block;
    padding: 0.6rem 0.9rem;
    font-size: 1rem;
    color: #161616;
    text-decoration: none;
    border-radius: 4px;

    &:hover {
      background: #efefef;
    }

    &[aria-current] {
      font-weight: 700;
    }
  }

  &.night ul {
    background: #1b1b1b;
    border-color: #3d3d3d;

    a {
      color: #f2f2f2;

      &:hover {
        background: #2e2e2e;
      }
    }
  }
}
</style>
