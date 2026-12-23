// Runs after `vite build`: writes the page text into the HTML so search engines
// and link previews can read it without running JavaScript.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { SITE, head, pages, render } from '../dist-ssr/entry-server.js'

const dist = new URL('../dist/', import.meta.url)
const template = await readFile(new URL('index.html', dist), 'utf8')
for (const slot of ['<!--page-head-->', '<!--page-html-->']) {
  if (!template.includes(slot)) throw new Error(`index.html is missing ${slot}`)
}

for (const page of pages) {
  const html = await render(page)
  const dir = new URL(`.${page.path}`, dist)
  await mkdir(dir, { recursive: true })
  await writeFile(
    new URL('index.html', dir),
    template.replace('<!--page-head-->', () => head(page)).replace('<!--page-html-->', () => html)
  )
}

const urls = pages.map(({ path }) => `  <url><loc>${SITE}${path}</loc></url>`).join('\n')
await writeFile(
  new URL('sitemap.xml', dist),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
)

await rm(new URL('../dist-ssr/', import.meta.url), { recursive: true })
console.log(`prerendered ${pages.length} page(s)`)
