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
      <h2 data-text>Let us take a look instead. We repair and secure <span class="nowrap">AI-built</span> apps for businesses without a full-time engineering team.</h2>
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
