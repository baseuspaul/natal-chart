import { readFileSync, writeFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const distPath = new URL('../dist/index.html', import.meta.url);
const template = readFileSync(distPath, 'utf8');
const placeholder = '<div id="root"></div>';
if (!template.includes(placeholder)) {
  throw new Error('В dist/index.html не найден пустой #root для prerender');
}

const vite = await createServer({
  mode: 'production',
  appType: 'custom',
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false },
});

try {
  const { default: StaticHome } = await vite.ssrLoadModule('/src/components/StaticHome.tsx');
  const markup = renderToStaticMarkup(React.createElement(StaticHome));
  const output = template.replace(placeholder, `<div id="root">${markup}</div>`);
  writeFileSync(distPath, output);
  console.log(`Prerender: ${markup.length} символов статического HTML добавлено в dist/index.html`);
} finally {
  await vite.close();
}
