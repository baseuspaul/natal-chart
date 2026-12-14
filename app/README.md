# Астра — натальная карта онлайн

Бесплатный расчёт натальной карты для русскоязычной аудитории. Всё считается
в браузере, бэкенда нет.

## Запуск

```bash
npm install
npm run dev      # разработка
npm run build    # продакшн-сборка в dist/
```

## Структура

- `src/lib/astro.ts` — расчёт карты: Swiss Ephemeris (swisseph-wasm), дома, аспекты.
- `src/lib/time.ts` — локальное время → UTC через IANA-таймзоны (исторические смещения).
- `src/lib/cities.ts` — поиск по офлайн-базе городов РФ/СНГ (`public/data/cities.json`).
- `src/lib/zodiac.ts` — знаки, глифы, аспекты, форматирование градусов.
- `src/components/BirthForm.tsx` — форма с автодополнением городов (клавиатура поддерживается).
- `src/components/ChartWheel.tsx` — SVG-колесо карты (ASC слева, разводка глифов).
- `src/components/Results.tsx` — большая тройка, таблицы планет и аспектов.
- `../scripts/` — генерация базы городов: GeoNames cities5000 + русские названия Wikidata.

## Данные и лицензии

- Swiss Ephemeris через `swisseph-wasm` — AGPL-3.0-or-later (эфемериды встроены, офлайн).
- GeoNames cities5000 — CC-BY 4.0 (указание источника в подвале сайта).
- Русские названия городов — Wikidata (CC0).
