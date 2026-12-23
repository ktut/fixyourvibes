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
      <h2 data-text>Let us take a look instead. We repair <span class="nowrap">AI-built</span> apps, then set up your AI tools and train your team so the next change follows the rules.</h2>
    </main>

    <div class="transition-section" data-flip="night"></div>

    <section class="about-section">
      <div class="journey-container">

        <h2 class="section-title-standalone" data-chapter="1" data-text>Your AI was never told the rules</h2>

        <div class="copy" data-chapter="2" data-text>
          <h3>So it made up its own</h3>
          <p>
            AI tools write code that looks finished. Underneath are extra layers, copied logic and
            security gaps that only show up in production. Fix the code alone, and the next prompt
            can put them straight back.
          </p>
        </div>

        <div class="copy" data-chapter="3" data-text>
          <h3>First, we fix the app</h3>
          <p>
            We read the whole codebase, cut what you don’t need, close the security holes and
            repair what’s breaking. You keep the features your business relies on.
          </p>
        </div>

        <div class="copy" data-chapter="4" data-text>
          <h3>Then we fix how it gets built</h3>
          <p>
            An AI coding tool works inside a harness: the instructions, skills and automatic checks
            around the model. We build yours around your codebase, then train your staff to use it
            and extend it themselves.
          </p>
        </div>

        <div class="copy" data-chapter="5" data-text>
          <h3>Guidance or a hard stop?</h3>
          <p>Knowing which one each rule needs is the expertise.</p>
          <dl>
            <dt>Guidance</dt>
            <dd>Rules and skills the AI reads, for work that takes judgment. A model can still miss one.</dd>
            <dt>Hard stops</dt>
            <dd>ESLint errors and failed CI builds, for what must never ship. Nobody gets past them by accident, human or AI.</dd>
          </dl>
          <p><a href="/ai-coding-harness/">How we decide what goes where</a></p>
        </div>

        <div class="copy" data-chapter="6" data-text>
          <h3>Who does the work</h3>
          <p>
            Three senior Java engineers with about 20 years each in enterprise software, and a
            design-system and interface specialist with about 15. We cover the front end, Java and
            Spring Boot services, AWS and Terraform, and the AI harness around all of it.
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

    .nowrap {
      white-space: nowrap;
    }
  }
}
</style>
