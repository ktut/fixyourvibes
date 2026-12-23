import test from 'node:test'
import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import inbound from '../netlify/functions/inbound.mjs'

const secret = 'whsec_' + Buffer.from('test signing secret').toString('base64')
Object.assign(process.env, { RESEND_API_KEY: 'test-key', CONTACT_TO: 'inbox@example.com', RESEND_WEBHOOK_SECRET: secret })
let calls = []
globalThis.fetch = async (url, init) => (calls.push(JSON.parse(init.body)), new Response('{}'))

function hook(event, { time = Math.floor(Date.now() / 1000), tamper = false } = {}) {
  calls = []
  const body = JSON.stringify(event)
  const signature = createHmac('sha256', Buffer.from('test signing secret')).update(`msg_1.${time}.${body}`).digest('base64')
  return inbound(new Request('http://localhost/api/inbound', {
    method: 'POST',
    headers: { 'svix-id': 'msg_1', 'svix-timestamp': String(time), 'svix-signature': `v1,AAAA v1,${signature}` },
    body: tamper ? body.replace('Hi', 'Yo') : body
  }))
}
const mail = { type: 'email.received', data: { email_id: 'e1', from: 'Sam <sam@example.com>', to: ['hello@fixyourvibes.com'], subject: 'Hi' } }

test('alerts us about mail to hello@', async () => {
  assert.equal((await hook(mail)).status, 200)
  assert.deepEqual(calls[0].to, ['inbox@example.com'])
  assert.match(calls[0].text, /sam@example\.com/)
})
test('rejects a changed or old message', async () => {
  assert.equal((await hook(mail, { tamper: true })).status, 401)
  assert.equal((await hook(mail, { time: 1000 })).status, 401)
  assert.equal(calls.length, 0)
})
test('ignores other addresses and events', async () => {
  await hook({ ...mail, data: { ...mail.data, to: ['spam@fixyourvibes.com'] } })
  assert.equal(calls.length, 0)
  await hook({ ...mail, type: 'email.sent' })
  assert.equal(calls.length, 0)
})
