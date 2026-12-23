<script>
import ContactForm from './components/ContactForm.vue'
import Footer from './components/Footer.vue'
import LogoBot from './components/LogoBot.vue'
import SceneBackground from './components/SceneBackground.vue'

export default {
  name: 'App',
  components: {
    ContactForm,
    Footer,
    LogoBot,
    SceneBackground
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
      logoHidden: false, // copy is passing underneath
      logoInverted: false, // Track if logo should be inverted
      sceneOn: false // 3D backdrop is running; until then CSS paints the background
    }
  },
  mounted() {
    this.startAnimation()
    window.addEventListener('scroll', this.handleScroll)
    this.handleScroll() // Check initial state
  },
  beforeUnmount() {
    if (this.animationInterval) {
      clearInterval(this.animationInterval)
    }
    window.removeEventListener('scroll', this.handleScroll)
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
    },
    handleScroll() {
      // The logo sits on dark between the two points where the page flips tone
      const logo = this.$refs.logo?.$el
      if (!logo) return
      const middle = (el) => {
        const rect = el.getBoundingClientRect()
        return rect.top + rect.height / 2
      }
      const box = logo.getBoundingClientRect()
      this.logoHidden = [...document.querySelectorAll('[data-text]')].some((el) => {
        const r = el.getBoundingClientRect()
        return r.top < box.bottom + 8 && r.bottom > box.top - 8 && r.left < box.right && r.right > box.left
      })
      const y = middle(logo)
      this.logoInverted =
        y > middle(document.querySelector('[data-flip="night"]')) &&
        y < middle(document.querySelector('[data-flip="paper"]'))
    }
  }
}
</script>

<template>
  <div class="app" :class="{ 'scene-on': sceneOn }">
    <SceneBackground @ready="sceneOn = $event" />
    <LogoBot ref="logo" class="logo" :class="{ 'logo-inverted': logoInverted, 'logo-hidden': logoHidden }" />
    <main class="hero" data-chapter="0">
      <h1 data-text>Your bull<span class="glitch"><span
          v-for="item in glitchText"
          :key="item.key"
          class="glitch-char"
        >{{ item.char }}</span></span>t <br class="break-mobile hide-larger"/>vibe-coded app <br class="break-mobile"/>is going to break <br class="break-mobile hide-larger"/>in production.</h1>
      <h2 data-text>Let us take a look instead.</h2>
      <p class="hero-offer" data-text>We repair, secure and look after <span class="nowrap">AI-built</span> apps for businesses without a full-time engineering team.</p>
    </main>

    <div class="transition-section" data-flip="night"></div>

    <section class="about-section">
      <div class="journey-container">

        <h2 class="section-title-standalone" data-chapter="1" data-text>The Reality of AI-Generated Code</h2>

        <div class="copy" data-chapter="2" data-text>
          <h3>The Problem</h3>
          <p>
            Modern AI code generators have democratized software development, but they've also
            introduced a new category of technical debt. Applications built by AI tools often
            ship with excessive abstraction layers, over-engineered patterns, duplicated logic,
            and subtle bugs that only manifest in production environments. What looks functional
            in development becomes a maintenance nightmare at scale.
          </p>
        </div>

        <div class="copy" data-chapter="3" data-text>
          <h3>Our Solution</h3>
          <p>
            We specialize in surgical refactoring and remediation of AI-generated SaaS applications.
            Our team performs deep code audits, eliminates unnecessary complexity, patches security
            vulnerabilities, optimizes performance bottlenecks, and restructures architectures for
            long-term maintainability—all while preserving your application's core functionality
            and business logic.
          </p>
        </div>

        <div class="copy" data-chapter="4" data-text>
          <h3>Our Team</h3>
          <p>
            Three senior Java engineers with about 20 years each in enterprise software, and a
            design-system and interface specialist with about 15. Between us we cover the whole
            app: front end, Java and Spring Boot services, and AWS infrastructure managed with
            Terraform.
          </p>
        </div>

        <div class="copy" data-chapter="5" data-text>
          <h3>Our Approach</h3>
          <p>
            Every engagement begins with a comprehensive technical audit. We trace through your
            entire codebase, identify structural weaknesses, document security risks, and map
            out a prioritized remediation plan. Then we execute with precision—refactoring with
            automated test coverage, modernizing deployment pipelines, and establishing code
            quality standards that prevent regression.
          </p>
        </div>

        <div class="copy" data-chapter="6" data-text>
          <h3>Why It Matters</h3>
          <p>
            Your application is more than code—it's your business engine. When that engine is
            built on unstable foundations, every new feature becomes a gamble, every deployment
            a risk. We give you confidence. Confidence that your infrastructure can scale.
            Confidence that your security posture is sound. Confidence that your team can
            iterate quickly without fear of breaking production.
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

.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.logo {
  position: fixed;
  top: 2rem;
  left: 2rem;
  width: 60px;
  height: 60px;
  cursor: pointer;
  z-index: 1000;
  transition: color 0.3s ease, opacity 0.2s ease, visibility 0.2s;

  &.logo-hidden {
    opacity: 0;
    visibility: hidden;
  }

  &.logo-inverted {
    color: #fff;
  }

  @media (max-width: 768px) {
    width: 50px;
    height: 50px;
    top: 1.5rem;
    left: 1.5rem;
  }
}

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
    font-size: clamp(1.2rem, 3vw, 2rem);
    font-weight: 400;
    color: $text-secondary;
    max-width: $width-container-max;
  }

  .hero-offer {
    margin-top: 0.4rem;
    font-size: clamp(1rem, 1.5vw, 1.15rem);
    line-height: 1.5;
    color: $text-secondary;
    max-width: 60rem;
    text-align: left;
    text-wrap: balance;

    .nowrap {
      white-space: nowrap;
    }

    @media (min-width: 768px) {
      text-align: center;
    }
  }
}

// The page turns from paper to night here, and back again in .dawn-section.
// These gradients are the fallback; once the scene is running it paints the
// same turn itself, so the sections go transparent.
.transition-section,
.dawn-section {
  position: relative;
  width: 100%;
  height: 50vh;

  @media (max-width: 768px) {
    height: 34vh;
  }
}

.transition-section {
  background: linear-gradient(180deg, #ffffff 0%, #0f0f0f 100%);
}

.dawn-section {
  background: linear-gradient(180deg, #0f0f0f 0%, #ffffff 100%);
}

.scene-on {
  .transition-section,
  .dawn-section,
  .about-section {
    background: transparent;
  }
}

.about-section {
  position: relative;
  z-index: 1;
  background: #0f0f0f;
  padding: clamp(5rem, 8vw, 8rem) $spacing-sm clamp(6rem, 14vh, 12rem);

  @media (min-width: 900px) and (min-aspect-ratio: 9/10) {
    padding-left: 0;
  }
  min-height: auto;

  .journey-container {
    display: flex;
    flex-direction: column;
    gap: clamp(24rem, 62vh, 44rem);
  }

  // Copy sits straight on the scene's background. On wide screens it keeps to
  // a column on the left, clear of the logo, and the scene stays to the right.
  [data-text] {
    width: 100%;
    max-width: 34rem;
    margin: 0 auto;

    @media (min-width: 900px) and (min-aspect-ratio: 9/10) {
      --beside: 1;
      width: 36vw;
      margin: 0 0 0 clamp(6.5rem, 9vw, 13rem);
    }
  }

  .section-title-standalone {
    font-size: clamp(2.5rem, 4.6vw, 4.75rem);
    font-weight: 800;
    font-stretch: 112%;
    letter-spacing: -0.035em;
    line-height: 1.05;
    color: #f2f2f2;
    text-wrap: balance;
  }

  .copy {
    h3 {
      margin-bottom: 1.25rem;
      font-size: clamp(2rem, 3.2vw, 3rem);
      font-weight: 700;
      font-stretch: 112%;
      letter-spacing: -0.03em;
      line-height: 1.1;
      color: #f2f2f2;
    }

    p {
      font-size: clamp(1.1rem, 1.35vw, 1.3rem);
      line-height: 1.6;
      color: rgba(255, 255, 255, 0.82);
      text-wrap: pretty;
    }
  }
}
</style>
