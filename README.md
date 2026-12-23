# Fix Your Vibes

A Vue 3 application built with the Options API and SASS.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Contact form email (optional). The form posts to `/api/contact` (`netlify/functions/contact.mjs`), which sends through [Resend](https://resend.com/). Set these in Netlify, never in the repo:
   - `RESEND_API_KEY` - a key with sending access only
   - `CONTACT_TO` - where enquiries go; separate several addresses with commas

   - `RESEND_WEBHOOK_SECRET` - signing secret of the Resend webhook for `email.received`, which points at `/api/inbound` (`netlify/functions/inbound.mjs`) and emails `CONTACT_TO` when mail reaches hello@fixyourvibes.com

   If the function isn't set up or fails, the form falls back to Formspree (`VITE_FORMSPREE_ENDPOINT`, see `.env.example`).

3. Start the development server:
```bash
npm run dev
```

4. Open your browser to the URL shown in the terminal (typically http://localhost:5173/)

## Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

The build also writes the page text into the HTML (`scripts/prerender.mjs`), so search engines and link previews can read it without JavaScript. Titles, descriptions and structured data live in `src/pages.js`, one entry per URL; each entry becomes an HTML file and a line in `sitemap.xml`.

## Preview Production Build

```bash
npm run preview
```

## Project Structure

- `src/App.vue` - Main application component with hero section
- `src/ServicePage.vue` - Layout for the service pages; their copy is in `src/services.js`, one entry per page
- `src/components/ServiceFigure.vue` - Small drawings for service pages, used only where one explains more than words
- `src/view.js` - Picks the page for a URL
- `src/components/SiteHeader.vue` - Logo and the Services menu
- `src/categorize.js` - Fills in the contact form from the visitor's own words (`npm test`)
- `src/components/SceneBackground.vue` - Fixed 3D background. Maps scroll position to a chapter (0 to 7) and drives the scene; falls back to plain CSS gradients without WebGL2 and shows still compositions for `prefers-reduced-motion`
- `src/scene/` - The scene itself, "The Exploded App": a SaaS dashboard sitting on its real stack (frontend, API gateway and services, databases, hosting), plus the surplus layers that appear in "The Problem"
  - `chapters.js` - One keyframe per page section: camera, focus, erosion, wiring, bugs. **Start here to retune the look**
  - `INTRO` in `ArchitectureScene.js` - Timing of the opening: the app works, a cursor clicks "Ship it", it breaks
  - `art.js` - Draws the UI and the tiers to canvas textures. `CALLS` maps each area of the dashboard to the service it calls, which drives the wiring
  - `shaders.js` - Slabs, particles, wires, light trails, depth of field, bloom and the paper/night flip
  - `ArchitectureScene.js` - Three.js engine that ties them together
  - In dev, `__scene.debug = { p: 0, t: 12, life: 3 }` in the console freezes a chapter, the clock and the intro (seconds since load); set it to `null` to resume
- `src/components/LogoBot.vue` - Animated logo; clicking it scrolls to the contact form
- `src/components/ContactForm.vue` - Contact form component
- `src/main.js` - Application entry point

## Scene markup

Sections opt in to the background with attributes in `src/App.vue`: `data-chapter="n"` marks the element whose centre triggers keyframe `n`, and `data-flip="night"` / `data-flip="paper"` mark where the page turns dark and light again.
