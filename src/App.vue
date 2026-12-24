<script>
import ContactForm from './components/ContactForm.vue'
import Footer from './components/Footer.vue'
import SceneBackground from './components/SceneBackground.vue'
import SiteHeader from './components/SiteHeader.vue'

export default {
  name: 'App',
  components: {
    ContactForm,
    Footer,
    SceneBackground,
    SiteHeader
  },
  data() {
    return {
      glitchText: [
        { char: '$', key: 0 },
        { char: 'h', key: 1 },
        { char: 'i', key: 2 }
      ],
      animationInterval: null,
      glitchIndex: 0, // Track which position shows special character
      sceneOn: false // 3D backdrop is running; until then CSS paints the background
    }
  },
  mounted() {
    this.startAnimation()
  },
  beforeUnmount() {
    if (this.animationInterval) {
      clearInterval(this.animationInterval)
    }
  },
  methods: {
    startAnimation() {
      const letters = [
        { correct: 's', special: '$' },
        { correct: 'h', special: '%' },
        { correct: 'i', special: '!' }
      ]

      this.animationInterval = setInterval(() => {
        this.glitchText = this.glitchText.map((item, index) => {
          // Only the position at glitchIndex shows its special character
          // The other positions show the correct letter
          const newChar = index === this.glitchIndex
            ? letters[index].special
            : letters[index].correct

          // Only update if character changed
          if (newChar !== item.char) {
            return {
              char: newChar,
              // Only increment key (trigger animation) when changing TO special character
              key: index === this.glitchIndex ? item.key + 3 : item.key
            }
          }
          return item
        })

        // Move to next position
        this.glitchIndex = (this.glitchIndex + 1) % 3
      }, 3000)
    }
  }
}
</script>

<template>
  <div class="app" :class="{ 'scene-on': sceneOn }">
    <SceneBackground @ready="sceneOn = $event" />
    <SiteHeader />
    <main class="hero" data-chapter="0">
      <h1 data-text>Your bull<span class="glitch"><span
          v-for="item in glitchText"
          :key="item.key"
          class="glitch-char"
        >{{ item.char }}</span></span>t <br class="break-mobile hide-larger"/>vibe-coded app <br class="break-mobile"/>is going to break <br class="break-mobile hide-larger"/>in production.</h1>
      <h2 data-text>Let us take a look instead. We build the harness and rules your AI never had, then use them to repair your app and guide every change after it.</h2>
    </main>

    <div class="transition-section" data-flip="night"></div>

    <section class="about-section">
      <div class="journey-container">

        <div class="copy" data-chapter="2" data-text>
          <h3>Your AI was never told the rules, so it made up its own</h3>
          <p>The product looks finished. The code underneath is full of extra layers, copied logic and security holes.</p>
        </div>

        <div class="copy" data-chapter="3" data-text>
          <h3>First, we set the rules</h3>
          <p>We build them into a harness around your AI tools.</p>
          <dl>
            <dt>Guidance</dt>
            <dd>Rules and skills, for work that takes judgment.</dd>
            <dt>Hard stops</dt>
            <dd>ESLint errors and failed CI builds, for what must never ship.</dd>
            <dt>Gaps</dt>
            <dd>Secrets, .env files and customer data, kept where the AI can’t see them.</dd>
          </dl>
        </div>

        <div class="copy" data-chapter="4" data-text>
          <h3>Then we fix your app</h3>
          <p>
            The same rules guide our repairs and every change your team makes next. We train them to
            run it all.
          </p>
          <p>We also take over internal tools and apps someone else built.</p>
        </div>

        <div class="copy" data-chapter="6" data-text>
          <h3>Who you’ll work with</h3>
          <p>
            Three senior Java engineers with about 20 years each in enterprise software, and a
            design-system and interface specialist with about 15.
          </p>
          <p class="worked-at">
            Our engineers have worked full-time at
            <strong>Oracle, JPMorgan&nbsp;Chase, Chicago&nbsp;Tribune, Fifth&nbsp;Third&nbsp;Bank, naviHealth and LexisNexis</strong>.
          </p>
        </div>

      </div>
    </section>

    <div class="dawn-section" data-flip="paper"></div>

    <ContactForm data-chapter="7" />
    <Footer />
  </div>
</template>

<style lang="scss">
@import './styles/global.scss';
@import './styles/variables.scss';
@import './styles/layout.scss';

.hero {
  position: relative;
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
  z-index: 1;
  justify-content: flex-start;
  padding: clamp(5.5rem, 12vh, 10rem) $spacing-md $spacing-md;
  text-align: center;
  margin: 0 auto;
  min-height: 100vh;
  @media (min-width: 768px) {
    align-items: center;
  }

  h1,
  h2 {
    text-align: left;
    @media (min-width: 768px) {
      text-align: center;
    }
    @media (min-width: 1200px) {
      .break-mobile.hide-larger {
        display: none;
      }
    }
  }

  h1 {
    font-size: clamp(2.5rem, 5.4vw, 5.6rem);
    font-weight: 800;
    font-stretch: 112%;
    letter-spacing: -0.035em;
    margin-bottom: 1.25rem;
    line-height: 1.08;

    @media (max-width: 480px) {
      font-size: 9.6vw; // keeps each line whole on small phones
    }

    background: $gradient-primary;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;

    .glitch {
      display: inline-block;
      perspective: 1000px;

      .glitch-char {
        display: inline-block;
        animation: flip3d 0.6s ease-in-out;
        transform-style: preserve-3d;
        background: $gradient-primary;
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }
    }

    @keyframes flip3d {
      0% {
        transform: rotateX(0deg);
        opacity: 1;
      }
      50% {
        transform: rotateX(90deg);
        opacity: 0;
      }
      51% {
        transform: rotateX(-90deg);
        opacity: 0;
      }
      100% {
        transform: rotateX(0deg);
        opacity: 1;
      }
    }
  }

  h2 {
    max-width: 46rem;
    font-size: clamp(1.15rem, 1.9vw, 1.6rem);
    font-weight: 400;
    line-height: 1.4;
    letter-spacing: -0.01em;
    color: $text-secondary;
    text-wrap: balance;
  }
}
</style>
