<script>
// The enquiry is one sentence to correct rather than a form to fill in. Every
// blank starts on an answer that is safe to leave alone; the email says which
// ones the sender actually chose.
const BLANKS = {
  size: {
    label: 'Company size',
    options: ['a small team', '10 to 50 people', '50 to 200 people', '200 to 1,000 people', 'over 1,000 people', 'just me']
  },
  app: {
    label: 'Kind of app',
    options: ['a web app', 'an internal tool', 'a customer portal', 'an online store', 'a SaaS product', 'a mobile app', 'a prototype']
  },
  tool: {
    label: 'Built with',
    options: ['AI tools', 'Lovable', 'Cursor', 'Claude Code', 'Replit', 'Bolt', 'v0', 'ChatGPT', 'a contractor’s help']
  },
  problem: {
    label: 'Main problem',
    options: [
      'It keeps breaking', 'It may not be secure', 'It’s too slow', 'Nobody can maintain it',
      'The interface is a mess', 'Every fix breaks something', 'It’s stuck before launch', 'We want a second opinion'
    ]
  },
  area: {
    label: 'Where the problem is',
    options: ['parts unknown', 'the front end', 'logins and permissions', 'the API and services', 'the database', 'payments', 'hosting and deployment', 'pretty much everywhere']
  },
  timing: {
    label: 'How soon',
    options: ['in the next few weeks', 'today, it’s down', 'this week', 'in the next few months', 'at some point']
  }
}
const defaults = () => Object.fromEntries(Object.entries(BLANKS).map(([k, b]) => [k, b.options[0]]))

export default {
  name: 'ContactForm',
  data() {
    return {
      answers: defaults(),
      chosen: {},
      name: '',
      email: '',
      note: '',
      isSubmitting: false,
      submitStatus: null
    }
  },
  computed: {
    // the sentence in pieces: plain strings, and { key } for each blank
    lines() {
      const b = (key) => ({ key, ...BLANKS[key] })
      return [
        ['We’re ', b('size'), ' with ', b('app'), ' built with ', b('tool'), '.'],
        [b('problem'), '. The trouble is in ', b('area'), '.'],
        ['We’d like help ', b('timing'), '.']
      ]
    },
    sentence() {
      return this.lines.map((l) => l.map((x) => (x.key ? this.answers[x.key] : x)).join('')).join(' ')
    }
  },
  methods: {
    async handleSubmit() {
      this.isSubmitting = true
      this.submitStatus = null
      const a = this.answers
      const untouched = Object.keys(BLANKS).filter((k) => !this.chosen[k]).map((k) => BLANKS[k].label)

      try {
        const formspreeEndpoint = import.meta.env.VITE_FORMSPREE_ENDPOINT || 'https://formspree.io/f/myzlggao'
        const response = await fetch(formspreeEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify({
            name: this.name,
            email: this.email,
            message: [this.sentence, this.note.trim()].filter(Boolean).join('\n\n'),
            ...Object.fromEntries(Object.entries(BLANKS).map(([k, b]) => [b.label, a[k]])),
            'Left on the default answer': untouched.join(', ') || 'none',
            _replyto: this.email,
            _subject: `Fix Your Vibes: ${a.problem} (${a.app}, ${a.tool})`
          })
        })
        if (!response.ok) throw new Error(response.status)
        this.submitStatus = 'success'
        // no personal details here, only what kind of enquiry was sent
        window.gtag?.('event', 'generate_lead', {
          form: 'contact', problem: a.problem, area: a.area, tool: a.tool, app: a.app, timing: a.timing
        })
        this.$nextTick(() => this.$refs.thanks?.focus())
      } catch (error) {
        this.submitStatus = 'error'
      } finally {
        this.isSubmitting = false
      }
    }
  }
}
</script>

<template>
  <section class="contact-section">
    <div id="contact" class="container" tabindex="-1" data-text>
      <div v-if="submitStatus === 'success'" ref="thanks" class="thanks" tabindex="-1" role="status">
        <h3>Got it, {{ name }}.</h3>
        <p>We’ll read this and reply to {{ email }}.</p>
      </div>

      <form v-else @submit.prevent="handleSubmit">
        <h3>What needs fixing?</h3>
        <p class="hint">Tap the underlined parts to make this yours.</p>

        <div class="sentence">
          <p v-for="(line, i) in lines" :key="i">
            <template v-for="(part, j) in line" :key="j">
              <span v-if="part.key" class="blank" :class="{ chosen: chosen[part.key] }">
                <span class="answer" aria-hidden="true">{{ answers[part.key] }}</span>
                <select v-model="answers[part.key]" :aria-label="part.label" @change="chosen[part.key] = true">
                  <option v-for="o in part.options" :key="o" :value="o">{{ o }}</option>
                </select>
              </span>
              <template v-else>{{ part }}</template>
            </template>
          </p>
        </div>

        <div class="reply">
          <label>
            <span>Your name</span>
            <input v-model="name" type="text" name="name" autocomplete="name" required />
          </label>
          <label>
            <span>Email to reply to</span>
            <input v-model="email" type="email" name="email" autocomplete="email" required />
          </label>
          <label class="wide">
            <span>Anything else? (optional)</span>
            <input v-model="note" type="text" name="note" autocomplete="off" />
          </label>
        </div>

        <button type="submit" class="submit-btn" :disabled="isSubmitting">
          {{ isSubmitting ? 'Sending…' : 'Send it over' }}
        </button>

        <p v-if="submitStatus === 'error'" class="error" role="alert">
          That didn’t send. Your answers are still here, so please try again.
        </p>
      </form>
    </div>
  </section>
</template>

<style lang="scss" scoped>
@import '../styles/variables.scss';

$ink: #161616;
$accent: #c8320f;

.contact-section {
  position: relative;
  z-index: 1;
  min-height: 100vh;
  display: flex;
  align-items: center;
  padding: clamp(5rem, 14vh, 9rem) $spacing-sm;

  @media (min-width: 900px) and (min-aspect-ratio: 9/10) {
    padding-left: 0;
  }
}

.container {
  width: 100%;
  max-width: 34rem;
  margin: 0 auto;
  outline: none;
  color: $ink;

  @media (min-width: 900px) and (min-aspect-ratio: 9/10) {
    max-width: min(66rem, 80vw);
    margin-left: clamp(6.5rem, 9vw, 13rem);
  }

  h3 {
    font-size: clamp(2rem, 3.2vw, 3rem);
    font-weight: 700;
    font-stretch: 112%;
    letter-spacing: -0.03em;
    line-height: 1.1;
  }
}

.hint {
  margin-top: 0.6rem;
  color: #5c5c5c;
}

.sentence {
  margin: clamp(1.75rem, 4vh, 2.75rem) 0 clamp(2rem, 5vh, 3.25rem);
  font-size: clamp(1.45rem, 2.5vw, 2.35rem);
  font-weight: 500;
  letter-spacing: -0.02em;
  line-height: 1.55;

  p + p {
    margin-top: 0.3em;
  }
}

// The visible answer sets the width; a real select lies invisibly on top, so
// phones and keyboards get their native picker.
.blank {
  position: relative;
  display: inline-block;
  max-width: 100%;
  line-height: 1.2;

  .answer {
    display: block;
    padding-right: 0.85em;
    font-weight: 700;
    border-bottom: 2px solid rgba($ink, 0.3);
    transition: color 0.2s ease, border-color 0.2s ease;

    &::after {
      content: '';
      position: absolute;
      right: 0.12em;
      top: 50%;
      width: 0.32em;
      height: 0.32em;
      border: solid currentColor;
      border-width: 0 2px 2px 0;
      transform: translateY(-70%) rotate(45deg);
    }
  }

  select {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    font-size: 1rem;
    cursor: pointer;
  }

  &:hover .answer,
  &.chosen .answer {
    color: $accent;
    border-color: $accent;
  }

  &:focus-within .answer {
    border-radius: 3px;
    outline: 2px solid $ink;
    outline-offset: 4px;
  }
}

.reply {
  display: grid;
  gap: 1.5rem 2.5rem;
  max-width: 46rem;

  @media (min-width: 600px) {
    grid-template-columns: 1fr 1fr;

    .wide {
      grid-column: 1 / -1;
    }
  }

  span {
    display: block;
    font-size: 0.95rem;
    color: #5c5c5c;
  }

  input {
    width: 100%;
    padding: 0.45rem 0 0.55rem;
    font: inherit;
    font-size: 1.2rem;
    font-weight: 500;
    color: $ink;
    background: none;
    border: 0;
    border-bottom: 2px solid #767676;
    border-radius: 0;
    transition: border-color 0.2s ease;

    &:focus {
      outline: none;
      border-color: $accent;
      box-shadow: 0 1px 0 $accent;
    }
  }
}

.submit-btn {
  margin-top: 2.25rem;
  padding: 1rem 2.25rem;
  font: inherit;
  font-size: 1.1rem;
  font-weight: 700;
  color: #fff;
  background: $ink;
  border: 0;
  border-radius: $border-radius;
  cursor: pointer;
  transition: background 0.2s ease;

  &:hover:not(:disabled) {
    background: $accent;
  }

  &:focus-visible {
    outline: 2px solid $ink;
    outline-offset: 4px;
  }

  &:disabled {
    opacity: 0.6;
    cursor: wait;
  }

  @media (max-width: 599px) {
    width: 100%;
  }
}

.error {
  margin-top: 1rem;
  color: $accent;
  font-weight: 500;
}

.thanks {
  outline: none;

  p {
    margin-top: 1rem;
    font-size: 1.25rem;
  }
}
</style>
