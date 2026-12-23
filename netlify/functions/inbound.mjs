// Tells us when mail arrives at hello@fixyourvibes.com. The message itself is
// read and answered in Resend (Inboxes); this only sends an alert, so the API
// key never needs more than sending access.
import { createHmac, timingSafeEqual } from 'node:crypto'

const ADDRESS = 'hello@fixyourvibes.com'
const oneLine = (s, max) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, max)

// Resend signs webhooks the Svix way: HMAC-SHA256 over "id.timestamp.body"
export function signed(headers, body, secret, now = Date.now()) {
  const id = headers.get('svix-id')
  const time = headers.get('svix-timestamp')
  if (!id || !time || !(Math.abs(now / 1000 - Number(time)) < 300)) return false
  const want = createHmac('sha256', Buffer.from(secret.replace(/^whsec_/, ''), 'base64')).update(`${id}.${time}.${body}`).digest()
  return (headers.get('svix-signature') ?? '').split(' ').some((part) => {
    const [version, value] = part.split(',')
    const got = Buffer.from(value ?? '', 'base64')
    return version === 'v1' && got.length === want.length && timingSafeEqual(got, want)
  })
}

export default async (request) => {
  if (request.method !== 'POST') return new Response('POST only', { status: 405 })
  const { RESEND_API_KEY: key, CONTACT_TO: to, RESEND_WEBHOOK_SECRET: secret } = process.env
  if (!key || !to || !secret) return new Response('Not set up yet', { status: 503 })

  const body = await request.text()
  if (!signed(request.headers, body, secret)) return new Response('Bad signature', { status: 401 })

  const { type, data } = JSON.parse(body)
  const recipients = [data?.to, data?.received_for].flat().map((a) => String(a ?? '').toLowerCase())
  if (type !== 'email.received' || !recipients.some((a) => a.includes(ADDRESS))) return new Response('Ignored')

  const from = oneLine(data.from, 200)
  const sent = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': `inbound-${data.email_id}` // retries must not send twice
    },
    body: JSON.stringify({
      from: `Fix Your Vibes <${ADDRESS}>`,
      to: to.split(',').map((s) => s.trim()),
      subject: `New mail to hello@: ${oneLine(data.subject, 150) || '(no subject)'}`,
      text: `From: ${from}\nSubject: ${oneLine(data.subject, 300) || '(no subject)'}\n\nRead and reply: https://resend.com/inboxes`
    })
  })
  if (sent.ok) return new Response('Sent')
  console.error('Resend refused the alert:', sent.status, await sent.text())
  return new Response('Could not send', { status: 502 }) // Resend will retry
}

export const config = { path: '/api/inbound' }
