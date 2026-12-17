# HEIC Converter: HEIC to JPG / PNG / WebP

A private, in-browser HEIC converter with a clean, Mobbin-inspired UI,.
Photos never leave your device: decoding happens locally with WebAssembly.

## Web app

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static site in ./dist
```

- Drag & drop, browse or paste; batch of any size
- JPG / PNG / WebP with a quality slider
- Per-file download or everything as one ZIP
- Light and dark mode

## SEO

Every page is pre-rendered at build time with its own title, description, canonical URL, Open Graph and Twitter tags,
JSON-LD (WebApplication, HowTo, FAQPage, BreadcrumbList), plus `sitemap.xml` and `robots.txt`.
Landing pages: `/heic-to-jpg/`, `/heic-to-png/`, `/heic-to-webp/`. All copy lives in `seo.config.js`.
The site URL is read from `VITE_SITE_URL` at build time (set in `.env.production`; change it if you fork).

## License

MIT
