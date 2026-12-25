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

function articleTemplate(template, homeSeo, seo, headline, extraNodes = []) {
  let html = template;
  html = replaceRequired(html, `<title>${homeSeo.title}</title>`, `<title>${seo.title}</title>`);
  html = replaceRequired(html, `content="${homeSeo.description}"`, `content="${seo.description}"`);
  html = replaceRequired(html, `<link rel="canonical" href="${homeSeo.url}" />`, `<link rel="canonical" href="${seo.url}" />`);
  html = replaceRequired(html, `<meta property="og:url" content="${homeSeo.url}" />`, `<meta property="og:url" content="${seo.url}" />`);
  html = html.replaceAll(`content="${homeSeo.ogTitle}"`, `content="${seo.ogTitle}"`);
  html = html.replaceAll(`content="${homeSeo.ogDescription}"`, `content="${seo.ogDescription}"`);
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline,
        description: seo.description,
        inLanguage: 'ru',
        mainEntityOfPage: seo.url,
        datePublished: '2026-12-21',
        dateModified: today,
        author: { '@type': 'Organization', name: 'Астра' },
        publisher: { '@type': 'Organization', name: 'Астра' },
      },
      ...extraNodes,
    ],
  };
  return html.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script type="application/ld+json">${JSON.stringify(articleJsonLd)}</script>`,
  );
}

function faqJsonLd(faq, pageUrl) {
  return {
    '@type': 'FAQPage',
    mainEntity: faq.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
    url: pageUrl,
    inLanguage: 'ru',
  };
}

const today = new Date().toISOString().slice(0, 10);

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
  const { default: PlanetSignPage } = await vite.ssrLoadModule('/src/pages/PlanetSignPage.tsx');
  const { default: AboutPage } = await vite.ssrLoadModule('/src/pages/AboutPage.tsx');
  const { PLANET_SIGN_PAGES, planetSignFaq } = await vite.ssrLoadModule('/src/lib/planetSignPages.ts');
  const {
    HOME_SEO, GUIDE_SEO, GUIDE_PATH, HOUSES_GUIDE_SEO, HOUSES_GUIDE_PATH, ASPECTS_GUIDE_SEO, ASPECTS_GUIDE_PATH, SYNASTRY_GUIDE_SEO, SYNASTRY_GUIDE_PATH, ABOUT_SEO, ABOUT_PATH, SITE_URL,
  } = await vite.ssrLoadModule('/src/lib/seo.ts');

  const homeMarkup = renderToStaticMarkup(React.createElement(StaticHome));
  writeFileSync(distPath, template.replace(placeholder, `<div id="root">${homeMarkup}</div>`));

  const pages = [
    { Component: AboutPage, path: ABOUT_PATH, seo: ABOUT_SEO, headline: 'О проекте Астра: как мы считаем натальные карты' },
    { Component: GuidePage, path: GUIDE_PATH, seo: GUIDE_SEO, headline: 'Что такое натальная карта и как её читать' },
    { Component: HousesGuidePage, path: HOUSES_GUIDE_PATH, seo: HOUSES_GUIDE_SEO, headline: 'Планеты в домах: значение 12 сфер жизни' },
    { Component: AspectsGuidePage, path: ASPECTS_GUIDE_PATH, seo: ASPECTS_GUIDE_SEO, headline: 'Аспекты в натальной карте: как читать связи между планетами' },
    { Component: SynastryGuidePage, path: SYNASTRY_GUIDE_PATH, seo: SYNASTRY_GUIDE_SEO, headline: 'Совместимость по натальной карте: как смотрят синастрию' },
    ...PLANET_SIGN_PAGES.map((page) => ({
      Component: PlanetSignPage,
      path: page.path,
      seo: {
        title: page.title,
        description: page.description,
        ogTitle: page.ogTitle,
        ogDescription: page.ogDescription,
        url: page.url,
      },
      headline: page.title.split(' — ')[0],
      props: { page },
      faq: planetSignFaq(page),
    })),
  ];
  const sizes = [];
  for (const page of pages) {
    const markup = renderToStaticMarkup(React.createElement(page.Component, page.props ?? {}));
    const dir = new URL(`../dist${page.path}`, import.meta.url);
    mkdirSync(dir, { recursive: true });
    const extra = page.faq ? [faqJsonLd(page.faq, page.seo.url)] : [];
    const seoTemplate = articleTemplate(template, HOME_SEO, page.seo, page.headline, extra);
    writeFileSync(new URL('index.html', dir), seoTemplate.replace(placeholder, `<div id="root">${markup}</div>`));
    sizes.push(`${page.path} ${markup.length}`);
  }

  // Sitemap собираем здесь, а не статичным файлом в public/ — иначе новые
  // программные страницы пришлось бы вносить вручную.
  const lastmod = today;
  const urls = [{ loc: SITE_URL, lastmod }, ...pages.map((page) => ({ loc: page.seo.url, lastmod }))];
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n  </url>`)
    .join('\n')}\n</urlset>\n`;
  writeFileSync(new URL('../dist/sitemap.xml', import.meta.url), sitemap);

  console.log(`Prerender: главная ${homeMarkup.length}; страниц: ${pages.length}; sitemap: ${urls.length} URL`);
} finally {
  await vite.close();
}
