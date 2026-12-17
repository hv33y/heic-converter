import { defineConfig, loadEnv } from 'vite';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { NAME, pages, steps, faq, compare } from './seo.config.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = (s) => String(s).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

function stepsHtml() {
  return steps.map((s) => `<li><h3>${esc(s.name)}</h3><p>${esc(s.text)}</p></li>`).join('');
}
function faqHtml() {
  return faq.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('');
}
function compareHtml() {
  const head = ['Format', 'Best for', 'Quality', 'File size', 'Compatibility'];
  return (
    `<thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead>` +
    `<tbody>${compare.map((r) => `<tr><th scope="row">${esc(r[0])}</th>${r.slice(1).map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>`
  );
}
function linksHtml(current) {
  return pages
    .map((p) => `<a href="${p.path}"${p.key === current.key ? ' aria-current="page"' : ''}>${p.key === 'home' ? 'All formats' : `HEIC to ${p.label}`}</a>`)
    .join('');
}

function jsonLd(page, site) {
  const url = site + page.path;
  const graph = [
    { '@type': 'WebSite', '@id': `${site}/#website`, url: `${site}/`, name: NAME, inLanguage: 'en' },
    {
      '@type': 'WebApplication',
      '@id': `${url}#app`,
      name: page.key === 'home' ? NAME : `HEIC to ${page.label} Converter`,
      url,
      description: page.desc,
      applicationCategory: 'MultimediaApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript and WebAssembly',
      isAccessibleForFree: true,
      inLanguage: 'en',
      image: `${site}/og-image.png`,
      featureList: ['Convert HEIC to JPG', 'Convert HEIC to PNG', 'Convert HEIC to WebP', 'Batch conversion', 'ZIP download', 'No upload, runs in the browser'],
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    {
      '@type': 'HowTo',
      name: `How to convert HEIC to ${page.label}`,
      step: steps.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s.name, text: s.text })),
    },
    {
      '@type': 'FAQPage',
      mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ];
  if (page.key !== 'home') {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${site}/` },
        { '@type': 'ListItem', position: 2, name: `HEIC to ${page.label}`, item: url },
      ],
    });
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
}

function render(template, page, site) {
  const map = {
    '{{SITE}}': site,
    '{{PATH}}': page.path,
    '{{TITLE}}': esc(page.title),
    '{{DESC}}': esc(page.desc),
    '{{H1}}': page.h1,
    '{{H1_TEXT}}': esc(strip(page.h1)),
    '{{LEDE}}': esc(page.lede),
    '{{ABOUT}}': esc(page.about),
    '{{FORMAT}}': page.format,
    '{{LABEL}}': esc(page.label),
    '{{STEPS}}': stepsHtml(),
    '{{FAQ}}': faqHtml(),
    '{{COMPARE}}': compareHtml(),
    '{{LINKS}}': linksHtml(page),
    '{{JSONLD}}': jsonLd(page, site),
    '{{YEAR}}': String(new Date().getFullYear()),
  };
  let out = template;
  for (const [k, v] of Object.entries(map)) out = out.split(k).join(v);
  return out;
}

function seoPlugin() {
  let site = '';
  let outDir = 'dist';
  let root = process.cwd();
  return {
    name: 'seo-pages',
    configResolved(cfg) {
      root = cfg.root;
      outDir = join(cfg.root, cfg.build.outDir);
      site = (loadEnv(cfg.mode, cfg.root, 'VITE_').VITE_SITE_URL || '').replace(/\/+$/, '');
    },
    // Dev server: render the home page. Build: keep tokens, closeBundle writes every page.
    transformIndexHtml(html, ctx) {
      return ctx.server ? render(html, pages[0], site) : html;
    },
    closeBundle() {
      const template = readFileSync(join(outDir, 'index.html'), 'utf8');
      for (const p of pages) {
        const html = render(template, p, site);
        if (p.path === '/') writeFileSync(join(outDir, 'index.html'), html);
        else {
          mkdirSync(join(outDir, p.path), { recursive: true });
          writeFileSync(join(outDir, p.path, 'index.html'), html);
        }
      }
      const today = new Date().toISOString().slice(0, 10);
      if (site) {
        const urls = pages
          .map((p) => `  <url>\n    <loc>${site}${p.path}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${p.key === 'home' ? '1.0' : '0.9'}</priority>\n  </url>`)
          .join('\n');
        writeFileSync(join(outDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
        writeFileSync(join(outDir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`);
      } else {
        writeFileSync(join(outDir, 'robots.txt'), 'User-agent: *\nAllow: /\n');
      }
    },
  };
}

export default defineConfig({
  plugins: [seoPlugin()],
  build: { target: 'es2020', chunkSizeWarningLimit: 4000 },
});
