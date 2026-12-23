import test from 'node:test'
import assert from 'node:assert/strict'
import contact from '../netlify/functions/contact.mjs'

const post = (body) => contact(new Request('http://localhost/api/contact', { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body) }))
const enquiry = { name: 'Test', email: 'test@example.com', message: 'Our app breaks', _subject: 'It keeps\nbreaking', 'Main problem': 'It keeps breaking' }
let calls
function setup({ configured = true, status = 200 } = {}) {
  calls = []
  process.env.RESEND_API_KEY = configured ? 'test-key' : ''
  process.env.CONTACT_TO = configured ? 'inbox@example.com' : ''
  globalThis.fetch = async (url, init) => (calls.push({ url, body: JSON.parse(init.body) }), new Response('{}', { status }))
}
test('sends the enquiry with the visitor as reply-to', async () => {
  setup()
  assert.equal((await post(enquiry)).status, 200)
  const { body } = calls[0]
  assert.deepEqual(body.to, ['inbox@example.com'])
  assert.equal(body.reply_to, 'test@example.com')
  assert.equal(body.subject, 'It keeps breaking')
  assert.match(body.text, /Our app breaks[\s\S]*Main problem: It keeps breaking/)
})
test('says it is not ready until it is set up, so the form falls back', async () => {
  setup({ configured: false })
  assert.equal((await post(enquiry)).status, 503)
  assert.equal(calls.length, 0)
})
test('rejects bad input without sending', async () => {
  setup()
  for (const bad of ['nope', 'null', {}, { ...enquiry, email: 'a@b.com, c@d.com' }, { ...enquiry, name: ' ' }]) assert.equal((await post(bad)).status, 400)
  assert.equal((await post({ ...enquiry, message: 'x'.repeat(20000) })).status, 413)
  assert.equal(calls.length, 0)
})
test('reports a refusal from Resend', async () => {
  setup({ status: 403 })
  assert.equal((await post(enquiry)).status, 502)
})
