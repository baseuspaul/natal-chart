# Астра — натальная карта онлайн

Бесплатный расчёт натальной карты для русскоязычной аудитории. Всё считается
в браузере, бэкенда нет.

## Запуск

```bash
npm install
npm run dev      # разработка
npm run build    # обычная продакшн-сборка в dist/
```

## Публикация

Публичная версия: https://натальная-карта.space/
Исходники: https://github.com/baseuspaul/natal-chart

Для GitHub Pages с собственным доменом сборка выполняется с корневым базовым путём:

```bash
npm run build
```

После Vite-сборки `scripts/prerender.mjs` добавляет статический HTML главной
и руководств `/chto-takoe-natalnaya-karta/` и `/planety-v-domah/`;
React очищает заглушку при запуске. Тексты статей загружаются отдельными
lazy-чанками и не утяжеляют главную.

Файл `public/CNAME` указывает GitHub Pages домен `xn----7sbaaba2efpd1bqi7kyb.space`.
Содержимое `dist/` публикуется в корень ветки `gh-pages`.

Старая адресация проекта на `baseuspaul.github.io` больше не используется.

## Структура

- `src/lib/astro.ts` — расчёт карты: Swiss Ephemeris (swisseph-wasm), дома, аспекты.
- `src/lib/time.ts` — локальное время → UTC через IANA-таймзоны (исторические смещения).
- `src/lib/cities.ts` — поиск по офлайн-базе городов РФ/СНГ (`public/data/cities.json`).
- `src/lib/zodiac.ts` — знаки, глифы, аспекты, форматирование градусов.
- `src/components/BirthForm.tsx` — форма с автодополнением городов (клавиатура поддерживается).
- `src/components/ChartWheel.tsx` — SVG-колесо карты (ASC слева, разводка глифов).
- `src/components/Results.tsx` — большая тройка, таблицы планет и аспектов.
- `src/components/Faq.tsx` — 7 содержательных ответов для посетителей и поиска.
- `public/robots.txt`, `public/sitemap.xml` — индексация и защита от дублей ссылок.
- `public/og-image.png` — социальная карточка; генератор `scripts/generate_og_image.py`.
- `src/lib/synthesis.ts` — связный портрет и выбор главных тем карты.
- `src/lib/texts/houses.ts` — 132 толкования 10 планет и Северного узла в 12 домах.
- `src/lib/texts/aspects.ts` — 94 толкования возможных аспектов личных пар.
- `src/lib/aspectReadings.ts` — отбор четырёх сильных и разнообразных аспектов.
- `../scripts/` — генерация базы городов: GeoNames cities5000 + русские названия Wikidata.

## Данные и лицензии

- Swiss Ephemeris через `swisseph-wasm` — AGPL-3.0-or-later (эфемериды встроены, офлайн).
- GeoNames cities5000 — CC-BY 4.0 (указание источника в подвале сайта).
- Русские названия городов — Wikidata (CC0).
