// Sorts a visitor's own words into the contact form's dropdown answers.
// Plain keyword rules: instant, nothing to download, and the text never leaves
// the page until they press send. Keys and answers must match BLANKS in
// ContactForm.vue; `npm test` checks that they do.
export const RULES = {
  size: [
    ['a one-person business', /\b(just me|only me|solo (founder|dev\w*)|on my own|by myself|one[- ]person|i'm a freelancer)\b/],
    ['a small team', /\b(small (team|business|company)|startup|few of us|(two|three|four|five|six) of us)\b/]
  ],
  app: [
    ['internal tool', /\b(internal(ly)?|back[- ]?office|admin (tool|panel)|our (own )?(staff|employees)|staff (use|tool)|crm|intranet|employees use)\b/],
    ['customer portal', /\b((customer|client|patient|member|partner) (portal|login)|portal)\b/],
    ['online store', /\b(shop|online store|store ?front|e-?commerce|shopify|(shopping )?cart)\b/],
    ['SaaS product', /\b(saas|subscribers|multi-?tenant)\b/],
    ['mobile app', /\b(mobile app|ios|android|iphone|app store|play store|react native|flutter)\b/],
    ['prototype', /\b(prototype|mvp|proof of concept|demo)\b/],
    ['web app', /\b(web ?app|website|web ?site|dashboard)\b/]
  ],
  tool: [
    ['Lovable', /\blovable(\.dev)?\b/],
    ['Cursor', /\bcursor\b/],
    ['Claude Code', /\bclaude\b/],
    ['Replit', /\breplit\b/],
    ['Bolt', /\bbolt(\.new)?\b/],
    ['v0', /\bv0(\.dev)?\b/],
    ['ChatGPT', /\b(chat ?gpt|openai|codex|gpt-?\d)/],
    ['a contractor’s help', /\b(contractor|freelancer|agency|outsourced|upwork|fiverr|offshore)\b/]
  ],
  problem: [
    ['It may not be secure', /\b(insecure|un(safe|secured)|(isn't|not|nor|be|is it|more) (very |really )?(secure|safe)|secur(e it|ity)|hack(ed|er|ers|ing)?|breach(ed)?|leak(s|ed|ing)?|vulnerab\w+|exposed|(see|seeing|access) (each other|other (people|user|customer|client)|someone else)\w*|rls|row[- ]level|gdpr|hipaa|soc ?2|pen ?test)/],
    ['It’s too slow', /\b(slow(er|ly|s)?|sluggish|lag(s|gy|ging)?|takes (forever|ages|too long|minutes)|time(s|d)? ?out|timeouts?|performance|speed)\b/],
    ['Nobody can maintain it', /\b((nobody|no one|no-one|none of us) (\w+ ){0,3}(understands?|knows?|maintains?|fix|touch|supports?)|maintain(s|ed|ing|able)?|maintenance|(dev|developer|contractor|freelancer|agency|engineer|he|she|they|who built it) (has |have |just )?(left|quit|disappeared|vanished|gone)|take (it )?over|hand(ed)? over|inherited)\b/],
    ['Every fix causes new bugs', /\b((every|each|any) (fix|change|update|new feature|prompt)|every time (we|i|you|they|someone) (\w+ )?(fix|change|update|add|touch|prompt|ask|edit)|(fix|change)(ing)? one thing|breaks? (something|other|another|everything)|regress\w+|whack[- ]a[- ]mole|spaghetti|going in circles)\b/],
    ['Our AI tools ignore our rules', /\b(claude\.md|(cursor|coding|lint) rules|guard ?rails?|harness|eslint|lint(er|ing)|(ignor(e|es|ing)|won't follow|doesn't follow|don't follow|not following|breaks) (our|the|my|any) (\w+ )?(rules?|standards?|guidelines?|conventions?|patterns?|instructions)|(train(ing)?|teach) (our|the|my) (\w+ )?(team|staff|devs|developers|people|employees))\b/],
    ['The interface is a mess', /\b(ugly|inconsistent|confusing|hard to use|clunky|looks? (bad|awful|terrible|off|amateur|generic|unprofessional|like)|redesign|design system|usability|(interface|ui|ux|design|layout|styling) (is|looks|feels|needs))\b/],
    ['It isn’t ready to launch', /\b(launch(ing)?|go(ing)? live|(get|getting|push|ship) (it )?(to|into) production|production[- ]ready|can't (deploy|ship|finish)|stuck|unfinished|(80|90)%|finish it)\b/],
    ['We want a second opinion', /\b(second opinion|review|audit|assess(ment)?|sanity check|due diligence|look (it )?over|health check)\b/],
    ['It keeps breaking', /\b(break(s|ing)?|broken?|crash(es|ed|ing)?|bug(s|gy)?|errors?|fail(s|ed|ing)?|(doesn't|does not|don't|stopped|not|isn't) work(ing)?|goes down|outages?|500|glitch\w*|freez(es|ing)|white screen)\b/]
  ],
  area: [
    ['with logins and access', /\b(log(ging)?[- ]?ins?|log(ged|s)? (in|out)|sign[- ]?(in|up)s?|auth\w*|passwords?|permissions?|access control|roles?|rls|row[- ]level|(see|seeing|access) (each other|other (people|user|customer|client)|someone else))/],
    ['with payments', /\b(payments?|stripe|paypal|checkout|billing|invoic\w+|charg(e|es|ed|ing)|refunds?|subscriptions?)\b/],
    ['in the database', /\b(database|supabase|postgres\w*|mysql|sql|firebase|mongo\w*|migrations?|quer(y|ies)|(data|records?|orders?) (\w+ )?(missing|lost|duplicated?|disappear\w*|wrong|corrupt\w*)|(lost|losing|loses|duplicate|missing|wrong|corrupt) (\w+ )?(data|records?|orders?))\b/],
    ['in the API and services', /\b(apis?|back[- ]?end|endpoints?|integrations?|webhooks?|server[- ]side|spring( boot)?|java|microservices?|sync(s|ing)?)\b/],
    ['with hosting', /\b(host(ing|ed)?|deploy\w*|aws|azure|vercel|netlify|heroku|terraform|docker|dns|domain|servers?|cloud|(site|app) is down|outages?|goes down)\b/],
    ['in the front end', /\b(front[- ]?end|ui|ux|interface|layout|buttons?|screens?|mobile view|css|styling|design|pages? (don't|won't|look\w*)|ugly|inconsistent)\b/],
    ['everywhere', /\b(everywhere|everything|all of it|the whole (thing|app)|top to bottom)\b/]
  ],
  timing: [
    ['today, because it’s down', /\b(((is|it's|site's|app's|went|been|completely|currently) down)|urgent(ly)?|asap|emergency|right now|immediately|today)\b/],
    ['this week', /\b(this week|(few|couple of) days|by (monday|tuesday|wednesday|thursday|friday|tomorrow)|tomorrow)\b/],
    ['in the next few months', /\b(few months|couple of months|next (month|quarter)|this (quarter|year)|q[1-4])\b/],
    ['whenever suits you', /\b(no rush|not urgent|whenever|at some point|eventually|someday|no hurry)\b/],
    ['in the next few weeks', /\b((few|couple of|next \w+) weeks|this month|next week|soon)\b/]
  ]
}

const NUMBER = /\b(\d[\d,]*)\s*(?:\+|plus|or so)?\s*(?:-?\s*(?:person|people|employees|staff|of us|team members)\b)/
const NEGATED = /\b(not|isn't|aren't|wasn't|never|no|without|don't need|doesn't need)\s+((really|very|too|that|an?|any)\s+)*$/

const sizeFor = (n) =>
  n <= 1 ? 'a one-person business' : n < 10 ? 'a small team' : n <= 50 ? 'a company of 10–50' : n <= 200 ? 'a company of 50–200' : n <= 1000 ? 'a company of 200–1,000' : 'a company of over 1,000'

// the answer with the most distinct hits wins; the earlier rule breaks a tie
export function categorize(input) {
  const text = input.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ')
  const found = {}
  for (const [key, rules] of Object.entries(RULES)) {
    let best = 0
    for (const [answer, pattern] of rules) {
      const hits = new Set()
      for (const m of text.matchAll(new RegExp(pattern.source, 'g'))) {
        if (!NEGATED.test(text.slice(0, m.index))) hits.add(m[0])
      }
      // "breaking" is what everyone says first, so anything more specific outranks it
      const score = answer === 'It keeps breaking' ? hits.size / 4 : hits.size
      if (score > best) {
        best = score
        found[key] = answer
      }
    }
  }
  const count = text.match(NUMBER)
  // "200 people use it" counts users, not colleagues
  if (count && !/^\s*(who )?(use|using|visit|signed|rely)/.test(text.slice(count.index + count[0].length))) {
    found.size = sizeFor(parseInt(count[1].replace(/,/g, ''), 10))
  }
  return found
}
