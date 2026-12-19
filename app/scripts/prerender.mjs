import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const distPath = new URL('../dist/index.html', import.meta.url);
const template = readFileSync(distPath, 'utf8');
const placeholder = '<div id="root"></div>';
if (!template.includes(placeholder)) {
  throw new Error('В dist/index.html не найден пустой #root для prerender');
}

function replaceRequired(html, from, to) {
  if (!html.includes(from)) throw new Error(`Prerender SEO: не найден фрагмент ${from.slice(0, 100)}`);
  return html.replace(from, to);
}

function guideTemplate(template, homeSeo, guideSeo) {
  let html = template;
  html = replaceRequired(html, `<title>${homeSeo.title}</title>`, `<title>${guideSeo.title}</title>`);
  html = replaceRequired(html, `content="${homeSeo.description}"`, `content="${guideSeo.description}"`);
  html = replaceRequired(html, `<link rel="canonical" href="${homeSeo.url}" />`, `<link rel="canonical" href="${guideSeo.url}" />`);
  html = replaceRequired(html, `<meta property="og:url" content="${homeSeo.url}" />`, `<meta property="og:url" content="${guideSeo.url}" />`);
  html = html.replaceAll(`content="${homeSeo.ogTitle}"`, `content="${guideSeo.ogTitle}"`);
  html = html.replaceAll(`content="${homeSeo.ogDescription}"`, `content="${guideSeo.ogDescription}"`);
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Что такое натальная карта и как её читать',
    description: guideSeo.description,
    inLanguage: 'ru',
    mainEntityOfPage: guideSeo.url,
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
  const { HOME_SEO, GUIDE_SEO, GUIDE_PATH } = await vite.ssrLoadModule('/src/lib/seo.ts');

  const homeMarkup = renderToStaticMarkup(React.createElement(StaticHome));
  writeFileSync(distPath, template.replace(placeholder, `<div id="root">${homeMarkup}</div>`));

  const guideMarkup = renderToStaticMarkup(React.createElement(GuidePage));
  const guideSeoTemplate = guideTemplate(template, HOME_SEO, GUIDE_SEO);
  const guideDir = new URL(`../dist${GUIDE_PATH}`, import.meta.url);
  mkdirSync(guideDir, { recursive: true });
  writeFileSync(
    new URL('index.html', guideDir),
    guideSeoTemplate.replace(placeholder, `<div id="root">${guideMarkup}</div>`),
  );

  console.log(`Prerender: главная ${homeMarkup.length} символов; руководство ${guideMarkup.length} символов`);
} finally {
  await vite.close();
}
