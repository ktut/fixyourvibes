import { services } from './services.js'

// One entry per URL. The build turns each into its own HTML file and lists it
// in sitemap.xml; the dev server uses the first one.
export const SITE = 'https://fixyourvibes.com'

const SHARE = `${SITE}/assets/share.jpg`

const organization = {
  '@type': 'Organization',
  '@id': `${SITE}/#organization`,
  name: 'Fix Your Vibes',
  url: `${SITE}/`,
  email: 'hello@fixyourvibes.com',
  logo: `${SITE}/assets/wrench-logo.png`,
  description: 'A collective that repairs AI-built apps, sets up AI coding harnesses and trains teams to use them. Its engineers have worked full-time at Oracle, JPMorgan Chase, Chicago Tribune, Fifth Third Bank, naviHealth and LexisNexis.',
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
      'We repair AI-built apps, then set up the rules, skills and CI checks around your AI coding tools and train your team. For mid-sized businesses.',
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
          'Repair and security work on apps built with AI tools, plus the rules, skills, lint checks, CI gates and staff training that guide future AI-assisted work.',
        provider: { '@id': organization['@id'] },
        audience: { '@type': 'BusinessAudience', audienceType: 'Mid-sized businesses' }
      }
    ]
  },
  ...services.map(({ path, title, description, name, nav }) => ({
    path,
    title,
    description,
    schema: [
      organization,
      { '@type': 'Service', name, description, url: SITE + path, provider: { '@id': organization['@id'] } },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: nav, item: SITE + path }
        ]
      }
    ]
  }))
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
