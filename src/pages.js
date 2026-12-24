// Everything search engines and link previews read about the site. The build
// writes it into the HTML and lists each entry in sitemap.xml.
export const SITE = 'https://fixyourvibes.com'

const SHARE = `${SITE}/assets/share.jpg`

const organization = {
  '@type': 'Organization',
  '@id': `${SITE}/#organization`,
  name: 'Fix Your Vibes',
  url: `${SITE}/`,
  email: 'hello@fixyourvibes.com',
  logo: `${SITE}/assets/wrench-logo.png`,
  description: 'A collective that builds AI coding harnesses, uses them to repair AI-built apps, and trains teams to run them. Its engineers have worked full-time at Oracle, JPMorgan Chase, Chicago Tribune, Fifth Third Bank, naviHealth and LexisNexis.',
  knowsAbout: ['AI coding harnesses', 'ESLint', 'Continuous integration', 'Java', 'Spring Boot', 'AWS', 'Terraform', 'Design systems'],
  founder: { '@type': 'Person', name: 'Ramzi Dreessen', url: 'https://rkdvis.com/' },
  location: [
    { '@type': 'Place', name: 'Chicago, Illinois' },
    { '@type': 'Place', name: 'Nashville, Tennessee' }
  ]
}

export const pages = [
  {
    path: '/',
    title: 'AI-Built App Repair & Coding Guardrails | Fix Your Vibes',
    description:
      'We build the rules, skills and CI checks your AI coding tools never had, then use them to repair your app and guide every change after it.',
    schema: [
      organization,
      {
        '@type': 'WebSite',
        '@id': `${SITE}/#website`,
        name: 'Fix Your Vibes',
        url: `${SITE}/`,
        publisher: { '@id': organization['@id'] }
      },
      {
        '@type': 'Service',
        name: 'AI-built app repair and AI coding harness setup',
        serviceType: 'Software repair',
        description:
          'We build a harness of rules, skills, lint checks, CI gates and limits on what AI tools can see, use it to repair and secure apps built with AI tools, and train staff to run it for future AI-assisted work.',
        provider: { '@id': organization['@id'] },
        audience: { '@type': 'BusinessAudience', audienceType: 'Mid-sized businesses' }
      }
    ]
  }
]

const escape = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export function head({ path, title, description, schema }) {
  const url = SITE + path
  const meta = (key, name, content) => `<meta ${key}="${name}" content="${escape(content)}">`
  const graph = JSON.stringify({ '@context': 'https://schema.org', '@graph': schema }).replace(/</g, '\\u003c')
  return [
    `<title>${escape(title)}</title>`,
    meta('name', 'description', description),
    `<link rel="canonical" href="${url}">`,
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', 'Fix Your Vibes'),
    meta('property', 'og:url', url),
    meta('property', 'og:title', title),
    meta('property', 'og:description', description),
    meta('property', 'og:image', SHARE),
    meta('property', 'og:image:width', '1200'),
    meta('property', 'og:image:height', '630'),
    meta('property', 'og:image:alt', 'A web app split into its frontend, services, databases and hosting, breaking apart'),
    meta('name', 'twitter:card', 'summary_large_image'),
    `<script type="application/ld+json">${graph}</script>`
  ].join('\n  ')
}
