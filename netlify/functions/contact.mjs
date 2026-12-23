// Sends a contact form enquiry through Resend. Until RESEND_API_KEY and
// CONTACT_TO are set in Netlify it answers 503, and the form falls back to
// Formspree, so no enquiry is lost while this is being set up.
const FROM = 'Fix Your Vibes <hello@fixyourvibes.com>'
const LIMIT = 10_000
const json = (status, body) => Response.json(body, { status })
const oneLine = (s, max) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, max)

export default async (request) => {
  if (request.method !== 'POST') return json(405, { error: 'POST only' })
  const { RESEND_API_KEY: key, CONTACT_TO: to } = process.env
  if (!key || !to) return json(503, { error: 'Not set up yet' })

  const raw = await request.text()
  if (raw.length > LIMIT) return json(413, { error: 'Too long' })
  let data
  try {
    data = JSON.parse(raw)
  } catch {
    return json(400, { error: 'Not JSON' })
  }
  const email = oneLine(data?.email, 254)
  const name = oneLine(data?.name, 120)
  if (!name || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email)) return json(400, { error: 'Name and email are required' })

  const { message, _subject, _replyto, ...details } = data
  const text = [
    String(message ?? ''),
    Object.entries(details).map(([k, v]) => `${oneLine(k, 60)}: ${oneLine(v, 300)}`).join('\n')
  ].join('\n\n')

  try {
    const sent = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: FROM,
        to: to.split(',').map((s) => s.trim()),
        reply_to: email,
        subject: oneLine(_subject, 200) || 'Fix Your Vibes enquiry',
        text
      })
    })
    if (sent.ok) return json(200, { ok: true })
    console.error('Resend refused the enquiry:', sent.status, await sent.text())
  } catch (error) {
    console.error('Resend could not be reached:', error)
  }
  return json(502, { error: 'Could not send' })
}

export const config = {
  path: '/api/contact',
  rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ['ip', 'domain'] }
}
