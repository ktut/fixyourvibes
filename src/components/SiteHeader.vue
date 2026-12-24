<script>
// Logo on the left, a small contact link on the right. Both take the tone of the page
// behind them and step aside where copy passes underneath.
import LogoBot from './LogoBot.vue'

export default {
  name: 'SiteHeader',
  components: { LogoBot },
  data() {
    return {
      hidden: { logo: false, link: false },
      night: false
    }
  },
  mounted() {
    window.addEventListener('scroll', this.update, { passive: true })
    window.addEventListener('resize', this.update)
    this.update()
  },
  beforeUnmount() {
    window.removeEventListener('scroll', this.update)
    window.removeEventListener('resize', this.update)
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
      this.hidden = { logo: covered(this.$refs.logo.$el), link: covered(this.$refs.link) }
      const y = middle(this.$refs.logo.$el)
      this.night = y > middle(document.querySelector('[data-flip="night"]')) && y < middle(document.querySelector('[data-flip="paper"]'))
    }
  }
}
</script>

<template>
  <header class="site-header">
    <LogoBot ref="logo" class="logo" :class="{ night, hidden: hidden.logo }" />
    <a ref="link" class="contact-link" :class="{ night, hidden: hidden.link }" href="#contact" @click.prevent="$refs.logo.toContact()">Contact</a>
  </header>
</template>

<style lang="scss">
.logo,
.contact-link {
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

.contact-link {
  top: 2.1rem;
  right: 2rem;
  padding: 0.6rem 0.5rem;
  font-size: 0.95rem;
  line-height: 1.4;
  color: #333;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
    text-underline-offset: 0.3em;
  }

  &:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 2px;
    border-radius: 3px;
  }

  @media (max-width: 768px) {
    top: 1.6rem;
    right: 1rem;
  }
}
</style>
