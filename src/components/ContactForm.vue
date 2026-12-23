<script>
import { categorize } from '../categorize.js'

// The enquiry is one sentence to correct rather than a form to fill in. Every
// blank starts on an answer that is safe to leave alone; the email says which
// ones the sender actually chose.
const BLANKS = {
  size: {
    label: 'Company size',
    options: ['a small team', 'a company of 10–50', 'a company of 50–200', 'a company of 200–1,000', 'a company of over 1,000', 'a one-person business']
  },
  app: {
    label: 'Kind of app',
    options: ['web app', 'internal tool', 'customer portal', 'online store', 'SaaS product', 'mobile app', 'prototype']
  },
  tool: {
    label: 'Built with',
    options: ['AI tools', 'Lovable', 'Cursor', 'Claude Code', 'Replit', 'Bolt', 'v0', 'ChatGPT', 'a contractor’s help']
  },
  problem: {
    label: 'Main problem',
    options: [
      'It keeps breaking', 'It may not be secure', 'It’s too slow', 'Nobody can maintain it',
      'The interface is a mess', 'Every fix causes new bugs', 'Our AI tools ignore our rules', 'It isn’t ready to launch', 'We want a second opinion'
    ]
  },
  area: {
    label: 'Where the problem is',
    options: ['hard to pin down', 'in the front end', 'with logins and access', 'in the API and services', 'in the database', 'with payments', 'with hosting', 'everywhere']
  },
  timing: {
    label: 'How soon',
    options: ['in the next few weeks', 'today, because it’s down', 'this week', 'in the next few months', 'whenever suits you']
  }
}
const FORMSPREE = import.meta.env.VITE_FORMSPREE_ENDPOINT || 'https://formspree.io/f/myzlggao'
const defaults = (preset) => ({ ...Object.fromEntries(Object.entries(BLANKS).map(([k, b]) => [k, b.options[0]])), ...preset })

export default {
  name: 'ContactForm',
  props: { preset: { type: Object, default: () => ({}) } }, // starting answers
  data() {
    return {
      answers: defaults(this.preset),
      chosen: {}, // set by hand
      guessed: {}, // filled in from the visitor's own words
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
      const b = (key, end = '') => ({ key, end, ...BLANKS[key] })
      return [
        ['We’re ', b('size', '.'), ' Our ', b('app'), ' was built with ', b('tool', '.')],
        [b('problem', '.'), ' The problem is ', b('area', '.')],
        ['We’d like help ', b('timing', '.')]
      ]
    },
    anyGuess() {
      return Object.values(this.guessed).some(Boolean)
    },
    sentence() {
      return this.lines.map((l) => l.map((x) => (x.key ? this.answers[x.key] + x.end : x)).join('')).join(' ')
    }
  },
  watch: {
    // Prefill as they type, but never touch an answer they picked themselves
    note(text) {
      clearTimeout(this.timer)
      this.timer = setTimeout(() => {
        const found = categorize(text)
        for (const k of Object.keys(BLANKS)) {
          if (this.chosen[k]) continue
          this.answers[k] = found[k] ?? this.preset[k] ?? BLANKS[k].options[0]
          this.guessed[k] = k in found
        }
      }, 250)
    }
  },
  beforeUnmount() {
    clearTimeout(this.timer)
  },
  methods: {
    pick(key) {
      this.chosen[key] = true
      this.guessed[key] = false
    },
    async handleSubmit() {
      this.isSubmitting = true
      this.submitStatus = null
      const a = this.answers
      const labels = (test) => Object.keys(BLANKS).filter(test).map((k) => BLANKS[k].label).join(', ') || 'none'

      try {
        const request = {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify({
            name: this.name,
            email: this.email,
            Page: window.location.pathname,
            message: [this.note.trim(), this.sentence].filter(Boolean).join('\n\n'),
            ...Object.fromEntries(Object.entries(BLANKS).map(([k, b]) => [b.label, a[k]])),
            'Chosen by hand': labels((k) => this.chosen[k]),
            'Guessed from their words': labels((k) => this.guessed[k]),
            'Left on the default answer': labels((k) => !this.chosen[k] && !this.guessed[k]),
            _replyto: this.email,
            _subject: `Fix Your Vibes: ${a.problem} (${a.app}, ${a.tool})`
          })
        }
        // Resend, through our own function. Formspree is the backup.
        let response = await fetch('/api/contact', request).catch(() => null)
        if (!response?.ok) response = await fetch(FORMSPREE, request)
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
        <p>We’ll read this and reply to {{ email }} within 2–3 business days.</p>
      </div>

      <form v-else @submit.prevent="handleSubmit">
        <h3>What needs fixing?</h3>

        <label class="words">
          <span>Tell us in your own words</span>
          <textarea
            v-model="note"
            name="note"
            rows="2"
            placeholder="Our Lovable app keeps crashing at checkout…"
          ></textarea>
        </label>
        <p class="hint">{{ anyGuess ? 'We filled this in from what you wrote. Tap anything that’s off.' : 'Or just tap the underlined parts.' }}</p>

        <div class="sentence">
          <p v-for="(line, i) in lines" :key="i">
            <template v-for="(part, j) in line" :key="j">
              <span v-if="part.key" class="keep"><span class="blank" :class="{ chosen: chosen[part.key] || guessed[part.key] }">
                <span :key="answers[part.key]" class="answer" :class="{ filled: guessed[part.key] }" aria-hidden="true">{{ answers[part.key] }}</span>
                <select v-model="answers[part.key]" :aria-label="part.label" @change="pick(part.key)">
                  <option v-for="o in part.options" :key="o" :value="o">{{ o }}</option>
                </select>
              </span>{{ part.end }}</span>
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
        </div>

        <button type="submit" class="submit-btn" :disabled="isSubmitting">
          {{ isSubmitting ? 'Sending…' : 'Send it over' }}
        </button>

        <p class="promise">We reply within 2–3 business days, and we’re happy to sign an NDA first. Prefer email? <a href="mailto:hello@fixyourvibes.com">hello@fixyourvibes.com</a></p>

        <p v-if="submitStatus === 'error'" class="error" role="alert">
          That didn’t send. Your answers are still here, so please try again, or email <a href="mailto:hello@fixyourvibes.com">hello@fixyourvibes.com</a>.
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
    max-width: min(66rem, 76vw);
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
  margin-top: 1.25rem;
  color: #5c5c5c;
}

.words {
  display: block;
  max-width: 46rem;
  margin-top: 1.5rem;

  span {
    display: block;
    margin-bottom: 0.5rem;
    font-weight: 600;
  }

  textarea {
    display: block;
    width: 100%;
    padding: 0.85rem 1rem;
    font: inherit;
    font-size: 1.15rem;
    line-height: 1.45;
    color: $ink;
    background: #fff;
    border: 2px solid #767676;
    border-radius: $border-radius;
    resize: vertical;
    field-sizing: content;
    min-height: 5.1rem;

    &::placeholder {
      color: #6b6b6b;
    }

    &:focus {
      outline: none;
      border-color: $accent;
    }
  }
}

.sentence {
  margin: 0.6rem 0 clamp(1.75rem, 4vh, 2.75rem);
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
// a full stop never wraps away from its answer
.keep {
  white-space: nowrap;
}

.blank {
  white-space: normal;
  position: relative;
  display: inline-block;
  max-width: calc(100% - 0.35em);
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

  .filled {
    animation: filled 0.9s ease-out;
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

@keyframes filled {
  from {
    background: rgba($accent, 0.22);
  }
}

@media (prefers-reduced-motion: reduce) {
  .blank .filled {
    animation: none;
  }
}

.reply {
  display: grid;
  gap: 1.5rem 2.5rem;
  max-width: 46rem;

  @media (min-width: 600px) {
    grid-template-columns: 1fr 1fr;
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

.promise {
  margin-top: 1rem;
  color: #5c5c5c;
}

.promise a,
.error a {
  color: inherit;
  text-underline-offset: 0.2em;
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
