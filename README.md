# Versalo

Landing page for Versalo — a fictional Shopify store translation SaaS.

## Stack

- Astro
- Semantic HTML5
- CSS3
- Vanilla JavaScript

No React, Vue, or other UI frameworks.

## Local development

```bash
cd versalo
npm install
npm run dev
```

Open the local URL shown in the terminal (usually `http://localhost:4321`).

## Production build

```bash
npm run build
npm run preview
```

Static output is written to `dist/`. Deploy that folder to any static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages, or a traditional web server).

## Canonical URL

Update `site` in `astro.config.mjs` after deployment so canonical and Open Graph URLs match your live domain.
