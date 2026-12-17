# Deploying to Cloudflare (no terminal needed)

## One-time setup
1. Cloudflare dashboard, **Workers & Pages**, **Create**, **Import a repository**, pick this repo.
2. Set **Production branch** to `master`.
3. Build command: `npm run build`. Deploy command: `npx wrangler deploy`.
4. After the first deploy: open the Worker, **Settings**, **Domains & Routes**, **Add**, **Custom domain**,
   enter `heic.harry.run`.

## Changing the domain
Edit `VITE_SITE_URL` in `.env.production` (used for canonical links, sitemap and social tags).

## After going live (SEO checklist)
1. Google Search Console: add `https://heic.harry.run`, verify with DNS.
2. Submit `https://heic.harry.run/sitemap.xml`, then Request indexing for the four pages.
3. Do the same in Bing Webmaster Tools.
4. Get backlinks: GitHub repo link and topics, Product Hunt, Show HN, Reddit, AlternativeTo.
