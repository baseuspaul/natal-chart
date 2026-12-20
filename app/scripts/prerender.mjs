import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const distPath = new URL('../dist/index.html', import.meta.url);
const template = readFileSync(distPath, 'utf8');
const placeholder = '<div id="root"></div>';
if (!template.includes(placeholder)) throw new Error('В dist/index.html не найден пустой #root для prerender');

function replaceRequired(html, from, to) {
  if (!html.includes(from)) throw new Error(`Prerender SEO: не найден фрагмент ${from.slice(0, 100)}`);
  return html.replace(from, to);
}

function articleTemplate(template, homeSeo, seo, headline) {
  let html = template;
  html = replaceRequired(html, `<title>${homeSeo.title}</title>`, `<title>${seo.title}</title>`);
  html = replaceRequired(html, `content="${homeSeo.description}"`, `content="${seo.description}"`);
  html = replaceRequired(html, `<link rel="canonical" href="${homeSeo.url}" />`, `<link rel="canonical" href="${seo.url}" />`);
  html = replaceRequired(html, `<meta property="og:url" content="${homeSeo.url}" />`, `<meta property="og:url" content="${seo.url}" />`);
  html = html.replaceAll(`content="${homeSeo.ogTitle}"`, `content="${seo.ogTitle}"`);
  html = html.replaceAll(`content="${homeSeo.ogDescription}"`, `content="${seo.ogDescription}"`);
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline,
    description: seo.description,
    inLanguage: 'ru',
    mainEntityOfPage: seo.url,
    datePublished: '2026-12-19',
    dateModified: '2026-12-19',
    author: { '@type': 'Organization', name: 'Астра' },
    publisher: { '@type': 'Organization', name: 'Астра' },
  };
  return html.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script type="application/ld+json">${JSON.stringify(articleJsonLd)}</script>`,
  );
}

const vite = await createServer({
  mode: 'production',
  appType: 'custom',
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false },
});

try {
  const { default: StaticHome } = await vite.ssrLoadModule('/src/components/StaticHome.tsx');
  const { default: GuidePage } = await vite.ssrLoadModule('/src/pages/GuidePage.tsx');
  const { default: HousesGuidePage } = await vite.ssrLoadModule('/src/pages/HousesGuidePage.tsx');
  const { default: AspectsGuidePage } = await vite.ssrLoadModule('/src/pages/AspectsGuidePage.tsx');
  const { default: SynastryGuidePage } = await vite.ssrLoadModule('/src/pages/SynastryGuidePage.tsx');
  const {
    HOME_SEO, GUIDE_SEO, GUIDE_PATH, HOUSES_GUIDE_SEO, HOUSES_GUIDE_PATH, ASPECTS_GUIDE_SEO, ASPECTS_GUIDE_PATH, SYNASTRY_GUIDE_SEO, SYNASTRY_GUIDE_PATH,
  } = await vite.ssrLoadModule('/src/lib/seo.ts');

  const homeMarkup = renderToStaticMarkup(React.createElement(StaticHome));
  writeFileSync(distPath, template.replace(placeholder, `<div id="root">${homeMarkup}</div>`));

  const pages = [
    { Component: GuidePage, path: GUIDE_PATH, seo: GUIDE_SEO, headline: 'Что такое натальная карта и как её читать' },
    { Component: HousesGuidePage, path: HOUSES_GUIDE_PATH, seo: HOUSES_GUIDE_SEO, headline: 'Планеты в домах: значение 12 сфер жизни' },
    { Component: AspectsGuidePage, path: ASPECTS_GUIDE_PATH, seo: ASPECTS_GUIDE_SEO, headline: 'Аспекты в натальной карте: как читать связи между планетами' },
    { Component: SynastryGuidePage, path: SYNASTRY_GUIDE_PATH, seo: SYNASTRY_GUIDE_SEO, headline: 'Совместимость по натальной карте: как смотрят синастрию' },
  ];
  const sizes = [];
  for (const page of pages) {
    const markup = renderToStaticMarkup(React.createElement(page.Component));
    const dir = new URL(`../dist${page.path}`, import.meta.url);
    mkdirSync(dir, { recursive: true });
    const seoTemplate = articleTemplate(template, HOME_SEO, page.seo, page.headline);
    writeFileSync(new URL('index.html', dir), seoTemplate.replace(placeholder, `<div id="root">${markup}</div>`));
    sizes.push(`${page.path} ${markup.length}`);
  }
  console.log(`Prerender: главная ${homeMarkup.length}; ${sizes.join('; ')}`);
} finally {
  await vite.close();
}
