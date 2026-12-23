<script>
import ContactForm from './components/ContactForm.vue'
import Footer from './components/Footer.vue'
import SceneBackground from './components/SceneBackground.vue'
import SiteHeader from './components/SiteHeader.vue'
import { services } from './services.js'

export default {
  name: 'ServicePage',
  components: { ContactForm, Footer, SceneBackground, SiteHeader },
  props: { path: { type: String, required: true } },
  data() {
    return {
      page: services.find((s) => s.path === this.path),
      harness: services[0],
      others: services.filter((s) => s.path !== this.path),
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
        <section v-for="s in page.sections" :key="s.title" class="row">
          <h2 data-text>{{ s.title }}</h2>
          <div class="body" data-text>
            <p v-if="s.text">{{ s.text }}</p>
            <table v-if="s.table">
              <thead>
                <tr><th v-for="h in s.table.head" :key="h" scope="col">{{ h }}</th></tr>
              </thead>
              <tbody>
                <tr v-for="[rule, place, why] in s.table.rows" :key="rule">
                  <th scope="row">{{ rule }}</th>
                  <td><strong :class="{ stop: place !== 'Guidance' }">{{ place }}</strong> {{ why }}</td>
                </tr>
              </tbody>
            </table>
            <ul v-if="s.list">
              <li v-for="item in s.list" :key="item">{{ item }}</li>
            </ul>
            <ol v-if="s.steps">
              <li v-for="[name, text] in s.steps" :key="name"><strong>{{ name }}.</strong> {{ text }}</li>
            </ol>
          </div>
        </section>

        <section v-if="path !== harness.path" class="row">
          <h2 data-text>Then we fix how it gets built</h2>
          <div class="body" data-text>
            <p>
              Repairs don’t last if the next prompt undoes them. We set up the AI coding tools your staff use and
              train them to run the setup: rules and skills for work that takes judgment, and ESLint errors and
              failed CI builds for what must never ship.
              <a :href="harness.path">How we decide what goes where</a>
            </p>
          </div>
        </section>

        <section class="row">
          <h2 data-text>Common questions</h2>
          <div class="body" data-text>
            <template v-for="[q, a] in page.questions" :key="q">
              <h3>{{ q }}</h3>
              <p>{{ a }}</p>
            </template>
          </div>
        </section>

        <section class="row">
          <h2 data-text>Who you’d work with</h2>
          <div class="body" data-text>
            <p>
              Fix Your Vibes is a collective based in Chicago and Nashville: three senior Java engineers with about
              20 years each in enterprise software, and a design-system and interface specialist with about 15. We
              cover the front end, Java and Spring Boot services, AWS and Terraform, and the AI harness around it all.
            </p>
            <p class="also">
              We also
              <template v-for="(o, i) in others" :key="o.path"
                ><a :href="o.path">{{ o.nav[0].toLowerCase() + o.nav.slice(1).replace('its security', 'security') }}</a
                >{{ ['.', ' and '][others.length - 1 - i] ?? ', ' }}</template
              >
            </p>
          </div>
        </section>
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
    padding: 3rem 1.5rem 4rem;
    color: #262626;

    @media (min-width: 900px) and (min-aspect-ratio: 9/10) {
      padding: 4rem 4rem 5rem $edge;
    }
  }

  .row {
    max-width: 34rem;
    margin: 0 auto;

    & + .row {
      margin-top: clamp(4rem, 9vh, 6.5rem);
    }

    @media (min-width: 900px) and (min-aspect-ratio: 9/10) {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
      gap: 4rem;
      max-width: 72rem;
      margin: 0;
    }

    h2 {
      margin-bottom: 1.25rem;
      font-size: clamp(1.6rem, 2.3vw, 2.2rem);
      font-weight: 700;
      font-stretch: 112%;
      letter-spacing: -0.03em;
      line-height: 1.12;
      color: #161616;
      text-wrap: balance;
    }

    h3 {
      font-size: 1.25rem;
      font-weight: 700;
      line-height: 1.35;
      color: #161616;
    }

    .body {
      max-width: 36rem;
    }

    p,
    li {
      font-size: 1.15rem;
      line-height: 1.6;
      text-wrap: pretty;
    }

    p + ul,
    p + table {
      margin-top: 1.25rem;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 1.05rem;
      line-height: 1.5;
      text-align: left;
    }

    thead {
      font-size: 0.95rem;
      color: #5c5c5c;
    }

    th,
    td {
      width: 50%;
      padding: 0.9rem 1.25rem 0.9rem 0;
      vertical-align: top;
      border-bottom: 1px solid #d5d5d5;
    }

    tbody th {
      font-weight: 500;
      color: #161616;
    }

    strong {
      font-weight: 700;
      color: #161616;
    }

    td strong {
      display: block;
    }

    td .stop {
      color: #c8320f;
    }

    h3 + p {
      margin-top: 0.35rem;
    }

    p + h3,
    .also {
      margin-top: 1.75rem;
    }

    ul,
    ol {
      padding-left: 1.3em;
    }

    ul {
      list-style: disc;
    }

    ol {
      list-style: decimal;
    }

    li {
      padding-left: 0.3em;

      & + li {
        margin-top: 0.75rem;
      }

      &::marker {
        color: #c8320f;
        font-weight: 700;
      }
    }

    a {
      color: #161616;
      text-underline-offset: 0.2em;

      &:hover {
        color: #c8320f;
      }
    }
  }
}
</style>
