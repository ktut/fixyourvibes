<script>
import ContactForm from './components/ContactForm.vue'
import Footer from './components/Footer.vue'
import ServiceFigure from './components/ServiceFigure.vue'
import SceneBackground from './components/SceneBackground.vue'
import SiteHeader from './components/SiteHeader.vue'
import { services } from './services.js'

export default {
  name: 'ServicePage',
  components: { ContactForm, Footer, SceneBackground, ServiceFigure, SiteHeader },
  props: { path: { type: String, required: true } },
  data() {
    return {
      page: services.find((s) => s.path === this.path),
      sceneOn: false
    }
  }
}
</script>

<template>
  <div class="app service" :class="{ 'scene-on': sceneOn }">
    <SceneBackground :chapter="page.chapter" @ready="sceneOn = $event" />
    <SiteHeader :path="path" />
    <main>
      <section class="about-section opening">
        <div data-text>
          <h1>{{ page.heading }}</h1>
          <p>{{ page.intro }}</p>
        </div>
      </section>
      <div class="dawn-section" data-flip="paper"></div>

      <article class="article">
        <ServiceFigure v-if="page.figure" :kind="page.figure" />
        <h2 data-text>What you end up with</h2>
        <ul data-text>
          <li v-for="o in page.outcomes" :key="o">{{ o }}</li>
        </ul>
      </article>
    </main>
    <ContactForm :preset="page.form" />
    <Footer />
  </div>
</template>

<style lang="scss">
@import './styles/global.scss';
@import './styles/layout.scss';

$edge: clamp(6.5rem, 9vw, 13rem);

.service {
  .opening {
    min-height: 100vh;
    display: flex;
    align-items: center;

    h1 {
      font-size: clamp(2.4rem, 4.2vw, 4.25rem);
      font-weight: 800;
      font-stretch: 112%;
      letter-spacing: -0.035em;
      line-height: 1.06;
      color: #f2f2f2;
      text-wrap: balance;
    }

    p {
      margin-top: 1.5rem;
      font-size: clamp(1.1rem, 1.35vw, 1.3rem);
      line-height: 1.6;
      color: rgba(255, 255, 255, 0.82);
      text-wrap: pretty;
    }

    @media (max-width: 899px) {
      align-items: flex-start;
      padding-top: 8rem;
    }
  }

  .dawn-section {
    height: 34vh;
  }

  .article {
    position: relative;
    z-index: 1;
    width: 100%;
    max-width: 37rem;
    margin: 0 auto;
    padding: 3rem 1.5rem 1rem;

    @media (min-width: 900px) and (min-aspect-ratio: 9/10) {
      max-width: none;
      padding: 4rem 4rem 1rem $edge;
    }

    h2 {
      font-size: 1.05rem;
      font-weight: 500;
      color: #5c5c5c;
    }

    ul {
      margin-top: 0.75rem;
      list-style: none;
    }

    li {
      padding: 0.35rem 0;
      font-size: clamp(1.4rem, 2.5vw, 2.25rem);
      font-weight: 700;
      font-stretch: 112%;
      letter-spacing: -0.025em;
      line-height: 1.2;
      color: #161616;
      text-wrap: balance;
    }
  }
}
</style>
