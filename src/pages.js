// One entry per URL. The build turns each into its own HTML file and lists it
// in sitemap.xml; the dev server uses the first one.
export const SITE = 'https://fixyourvibes.com'

const SHARE = `${SITE}/assets/share.jpg`

const organization = {
  '@type': 'Organization',
  '@id': `${SITE}/#organization`,
  name: 'Fix Your Vibes',
  url: `${SITE}/`,
  logo: `${SITE}/assets/wrench-logo.png`
}

export const pages = [
  {
    path: '/',
    title: 'AI-Built App Repair, Security & Support | Fix Your Vibes',
    description:
      'Senior engineers who repair, secure and look after AI-built apps, for mid-sized businesses without a full-time engineering team.',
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
        name: 'AI-built app repair, security and support',
        serviceType: 'Software repair and maintenance',
        description:
          'Code audits, refactoring, security fixes and deployment work for applications built with AI tools.',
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
