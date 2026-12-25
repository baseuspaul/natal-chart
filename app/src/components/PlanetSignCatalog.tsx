import { useState } from 'react';
import { PLANET_SIGN_PLANETS, planetSignPath } from '@/lib/planetSignPages';
import { getPlanetSignDeep } from '@/lib/texts/planetSignDeep';
import { GLYPH_FONT, SIGNS, SIGNS_PREP } from '@/lib/zodiac';

const SHORT_PLANET_NAMES: Record<string, string> = {
  node: 'Узел Сев.',
  asc: 'Асц.',
};

export default function PlanetSignCatalog() {
  const [planetIndex, setPlanetIndex] = useState(3); // Венера — частая и понятная для первого чтения
  const [signIndex, setSignIndex] = useState(7); // Скорпион
  const [expanded, setExpanded] = useState(false);

  const planet = PLANET_SIGN_PLANETS[planetIndex];
  const sign = SIGNS[signIndex];
  const deep = getPlanetSignDeep(planet.key, signIndex);
  const path = planetSignPath(planet.key, signIndex);

  function selectPlanet(i: number) {
    setPlanetIndex(i);
    setExpanded(false);
  }

  function selectSign(i: number) {
    setSignIndex(i);
    setExpanded(false);
  }

  return (
    <section id="planet-sign-catalog" className="mx-auto mt-12 max-w-4xl border-t border-border pt-8">
      <h2 className="font-display text-2xl text-foreground">Толкования: планеты в знаках</h2>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
        Выбери планету и знак — разбор этой связки откроется прямо здесь.
        Можно почитать сразу, даже без расчёта своей карты.
      </p>

      <div className="mt-6 grid gap-4">
        <div>
          <p className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">1. Планета</p>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 sm:gap-2.5" role="group" aria-label="Выбор планеты">
            {PLANET_SIGN_PLANETS.map((p, i) => {
              const active = i === planetIndex;
              return (
                <button
                  key={p.key}
                  type="button"
                  data-cat-planet={p.key}
                  aria-pressed={active}
                  title={p.name}
                  onClick={() => selectPlanet(i)}
                  className={`min-w-0 rounded-xl border px-1.5 py-2 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-2.5 ${
                    active
                      ? 'border-primary bg-primary/15 shadow-[0_0_24px_rgba(217,179,108,0.14)]'
                      : 'border-border bg-card hover:border-primary/50 hover:bg-card/70'
                  }`}
                >
                  <span className="block text-lg leading-tight text-primary" style={{ fontFamily: GLYPH_FONT }}>{p.glyph}</span>
                  <span className="mt-1 block text-[11px] font-medium leading-tight text-foreground sm:text-xs">
                    {SHORT_PLANET_NAMES[p.key] ?? p.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">2. Знак зодиака</p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 sm:gap-2.5" role="group" aria-label="Выбор знака зодиака">
            {SIGNS.map((s, i) => {
              const active = i === signIndex;
              return (
                <button
                  key={s.name}
                  type="button"
                  data-cat-sign={i}
                  aria-pressed={active}
                  onClick={() => selectSign(i)}
                  className={`flex min-w-0 items-center justify-center gap-1.5 rounded-xl border px-1.5 py-2.5 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-2 ${
                    active
                      ? 'border-primary bg-primary/15 text-foreground shadow-[0_0_24px_rgba(217,179,108,0.14)]'
                      : 'border-border bg-card text-foreground hover:border-primary/50 hover:bg-card/70'
                  }`}
                >
                  <span className="text-base text-primary" style={{ fontFamily: GLYPH_FONT }}>{s.glyph}</span>
                  <span className="text-xs font-medium sm:text-sm">{s.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <article data-cat-card={`${planet.key}:${signIndex}`} className="mt-6 rounded-2xl border border-border bg-card p-4 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/60 pb-4">
          <div className="min-w-0">
            <h3 className="font-display text-2xl text-foreground">
              {planet.name} в {SIGNS_PREP[signIndex]}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">Что значит для сферы: {planet.theme}</p>
          </div>
          <span className="text-3xl text-primary" style={{ fontFamily: GLYPH_FONT }} aria-hidden="true">
            {planet.glyph}
            <span className="mx-1 text-muted-foreground">·</span>
            {sign.glyph}
          </span>
        </div>

        <div className="mt-5 grid gap-5">
          <p className="text-base leading-relaxed text-foreground/90">{planet.texts[signIndex]}</p>

          {deep && (
            <>
              <div>
                <h4 className="mb-2 font-display text-lg text-primary">В чём сила</h4>
                <p className="text-base leading-relaxed text-foreground/90">{deep.strength}</p>
              </div>
              <div>
                <h4 className="mb-2 font-display text-lg text-primary">В отношениях</h4>
                <p className="text-base leading-relaxed text-foreground/90">{deep.love}</p>
              </div>
              <div className="rounded-xl border border-primary/35 bg-primary/5 p-4">
                <h4 className="mb-2 font-display text-lg text-primary">Что с этим делать</h4>
                <p className="text-base leading-relaxed text-foreground/90">{deep.advice}</p>
              </div>

              {expanded && (
                <>
                  <div>
                    <h4 className="mb-2 font-display text-lg text-primary">Где возникают сложности</h4>
                    <p className="text-base leading-relaxed text-foreground/90">{deep.challenge}</p>
                  </div>
                  <div>
                    <h4 className="mb-2 font-display text-lg text-primary">В работе и делах</h4>
                    <p className="text-base leading-relaxed text-foreground/90">{deep.work}</p>
                  </div>
                  <div className="rounded-xl border border-border/70 bg-background/40 p-4">
                    <h4 className="mb-3 font-display text-lg text-foreground">Частые вопросы</h4>
                    <div className="grid gap-4">
                      {deep.faq.map((f) => (
                        <div key={f.q}>
                          <p className="font-medium text-foreground">{f.q}</p>
                          <p className="mt-1 text-sm leading-relaxed text-foreground/85">{f.a}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
          {deep && (
            <button
              type="button"
              data-cat-expand
              onClick={() => setExpanded((v) => !v)}
              className="rounded-full border border-primary/40 bg-primary/10 px-4 py-2 text-xs font-medium text-foreground transition-colors hover:border-primary hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
            >
              {expanded ? 'Свернуть до основного ↑' : 'Читать продолжение прямо здесь ↓'}
            </button>
          )}
          <a
            href={path ?? undefined}
            className="text-xs text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary sm:text-sm"
          >
            Открыть отдельной страницей{'\u00A0'}→
          </a>
        </div>
      </article>

      {/* Статичные ссылки на все 144 страницы остаются в DOM и в пререндеренном HTML для роботов. */}
      <details className="mt-6 rounded-xl border border-border/70 bg-card/40 px-4 py-3">
        <summary className="cursor-pointer text-xs text-muted-foreground transition-colors hover:text-foreground">
          Все 144 разбора списком ссылок — перейти сразу на нужную страницу
        </summary>
        <div className="mt-4 grid gap-4">
          {PLANET_SIGN_PLANETS.map((p) => (
            <div key={p.key}>
              <h4 className="font-display text-sm text-foreground">
                <span className="mr-2 text-primary" aria-hidden="true">{p.glyph}</span>
                {p.name}
              </h4>
              <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                {SIGNS.map((s, i) => (
                  <li key={s.name}>
                    <a href={planetSignPath(p.key, i) ?? undefined} className="text-xs text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground">
                      {s.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </details>
    </section>
  );
}
