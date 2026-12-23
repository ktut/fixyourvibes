import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { categorize, RULES } from '../src/categorize.js'

const cases = [
  ['Our Lovable app keeps crashing when customers try to check out with Stripe. We have 40 employees.',
    { tool: 'Lovable', problem: 'It keeps breaking', area: 'with payments', size: 'a company of 10–50' }],
  ['The contractor who built our internal tool left and nobody here understands it',
    { app: 'internal tool', problem: 'Nobody can maintain it' }],
  ['Users can see each other\'s data in Supabase', { problem: 'It may not be secure', area: 'with logins and access' }],
  ['Is it secure? We built a customer portal in Replit', { problem: 'It may not be secure', app: 'customer portal', tool: 'Replit' }],
  ['The dashboard is really slow, database queries take forever', { problem: 'It’s too slow', area: 'in the database', app: 'web app' }],
  ['Every time we fix a bug something else breaks', { problem: 'Every fix causes new bugs' }],
  ['The UI looks inconsistent and confusing', { problem: 'The interface is a mess', area: 'in the front end' }],
  ['We need to launch our MVP next month, made with Cursor', { problem: 'It isn’t ready to launch', app: 'prototype', tool: 'Cursor', timing: 'in the next few months' }],
  ['Cursor keeps ignoring our coding standards', { problem: 'Our AI tools ignore our rules', tool: 'Cursor' }],
  ['Can you train our staff to use Claude Code safely?', { problem: 'Our AI tools ignore our rules', tool: 'Claude Code' }],
  ['It crashes every time a customer uploads a file', { problem: 'It keeps breaking' }],
  ['Our site is down, urgent!', { timing: 'today, because it’s down' }],
  ['It’s not slow, but login doesn’t work', { problem: 'It keeps breaking', area: 'with logins and access' }],
  ['It isn’t secure', { problem: 'It may not be secure' }],
  ['No rush, we just want a second opinion', { problem: 'We want a second opinion', timing: 'whenever suits you' }],
  ['We are a 1,200 person company', { size: 'a company of over 1,000' }]
]
for (const [text, want] of cases) {
  test(text, () => {
    const got = categorize(text)
    for (const k in want) assert.equal(got[k], want[k], k)
  })
}
test('says nothing when there is nothing to go on', () => {
  assert.deepEqual(categorize(''), {})
  assert.deepEqual(categorize('Hello there, can you help?'), {})
})
test('users are not staff', () => assert.equal(categorize('200 people use it').size, undefined))
test('every answer exists in the form', () => {
  const form = readFileSync(new URL('../src/components/ContactForm.vue', import.meta.url), 'utf8')
  for (const rules of Object.values(RULES)) for (const [answer] of rules) assert.ok(form.includes(`'${answer}'`), answer)
})
