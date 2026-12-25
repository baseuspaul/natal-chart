import type { NatalChart } from '@/lib/astro';
import { PLANET_ROLES, ascText, planetHouseText, planetText } from '@/lib/interpretations';
import { HOUSE_LABELS } from '@/lib/texts/houses';
import { getPlanetSignDeep } from '@/lib/texts/planetSignDeep';
import { planetSignPath } from '@/lib/planetSignPages';
import { buildNarrative } from '@/lib/synthesis';
import { GLYPH_FONT, SIGNS_PREP, signOf } from '@/lib/zodiac';

export default function Interpretation({ chart }: { chart: NatalChart }) {
  const sections = buildNarrative(chart);
  const planets = chart.planets.filter((p) => planetText(p.key, signOf(p.longitude)));

  return (
    <section className="min-w-0">
      <h3 className="font-display text-2xl text-foreground">Твой портрет</h3>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Разбор собран из главных тем твоей карты — как единый рассказ, а не список позиций.
        Это не приговор, а повод посмотреть на себя под новым углом.
      </p>

      <div className="mt-8 grid max-w-3xl gap-10">
        {sections.map((section) => (
          <article key={section.title}>
            <h4 className="border-b border-border pb-3 font-display text-xl text-primary">{section.title}</h4>
            <div className="mt-4 grid gap-4">
              {section.paragraphs.map((text, i) => (
                <p key={i} className="text-base leading-relaxed text-foreground/90">{text}</p>
              ))}
            </div>
          </article>
        ))}
      </div>

      <div className="mt-12 max-w-3xl">
        <h3 className="font-display text-2xl text-foreground">Подробный разбор по планетам</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Здесь каждая планета рассмотрена в твоём конкретном положении — и знаке, и доме.
          Открой любую карточку: внутри сильные стороны, сложности, отношения, работа и практический совет.
        </p>

        <div className="mt-5 grid gap-3">
          {[...planets, ...(chart.asc !== null ? [{ key: 'asc', name: 'Асцендент', glyph: '↑', longitude: chart.asc, house: null, retrograde: false }] : [])].map((p, idx) => {
            const sign = signOf(p.longitude);
            const houseText = planetHouseText(p.key, p.house);
            const deep = getPlanetSignDeep(p.key, sign);
            const signText = p.key === 'asc' ? ascText(sign) : planetText(p.key, sign);
            return (
              <details
                key={p.key}
                open={idx === 0 ? true : undefined}
                className="group/item rounded-xl border border-border bg-card px-5 py-4"
              >
                <summary className="flex min-h-10 cursor-pointer list-none items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                  <span className="text-2xl text-primary" style={{ fontFamily: GLYPH_FONT }}>{p.glyph}</span>
                  <span className="flex-1">
                    <span className="block font-display text-lg text-foreground">{p.name} в {SIGNS_PREP[sign]}</span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {p.key === 'asc' ? 'первое впечатление и стиль входа в жизнь' : PLANET_ROLES[p.key]}
                      {p.house ? ` · ${p.house}-й дом` : ''}
                      {p.retrograde && p.key !== 'node' ? ' · ретроградная' : ''}
                    </span>
                  </span>
                  <span className="text-xl text-muted-foreground transition-transform group-open/item:rotate-45">+</span>
                </summary>

                <div className="mt-4 grid gap-5 border-t border-border/60 pt-4">
                  <div>
                    <p className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">Суть положения</p>
                    <p className="text-base leading-relaxed text-foreground/90">{signText}</p>
                  </div>

                  {deep && (
                    <>
                      <div>
                        <h5 className="mb-2 font-display text-lg text-primary">Сильная сторона</h5>
                        <p className="text-base leading-relaxed text-foreground/90">{deep.strength}</p>
                      </div>
                      <div>
                        <h5 className="mb-2 font-display text-lg text-primary">Где могут возникать сложности</h5>
                        <p className="text-base leading-relaxed text-foreground/90">{deep.challenge}</p>
                      </div>
                      <div>
                        <h5 className="mb-2 font-display text-lg text-primary">В отношениях</h5>
                        <p className="text-base leading-relaxed text-foreground/90">{deep.love}</p>
                      </div>
                      <div>
                        <h5 className="mb-2 font-display text-lg text-primary">В работе и делах</h5>
                        <p className="text-base leading-relaxed text-foreground/90">{deep.work}</p>
                      </div>
                      <div className="rounded-xl border border-primary/35 bg-primary/5 p-4">
                        <h5 className="mb-2 font-display text-lg text-primary">Что с этим делать</h5>
                        <p className="text-base leading-relaxed text-foreground/90">{deep.advice}</p>
                      </div>
                    </>
                  )}

                  {houseText && p.house && (
                    <div className="rounded-xl border border-border/70 bg-background/40 p-4">
                      <h5 className="mb-2 font-display text-lg text-foreground">
                        Сфера дома: {p.house}-й дом — {HOUSE_LABELS[p.house - 1]}
                      </h5>
                      <p className="text-base leading-relaxed text-foreground/90">{houseText}</p>
                    </div>
                  )}

                  {p.key !== 'asc' && planetSignPath(p.key, sign) && (
                    <p>
                      <a
                        href={planetSignPath(p.key, sign) ?? undefined}
                        className="text-sm text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        Открыть страницу этого положения отдельно →
                      </a>
                    </p>
                  )}
                </div>
              </details>
            );
          })}
        </div>
      </div>

      {chart.asc === null && (
        <p className="mt-6 max-w-3xl rounded-xl border border-dashed border-border p-4 text-sm leading-relaxed text-muted-foreground">
          Укажи точное время рождения — и портрет станет полнее: добавятся асцендент
          (первое впечатление) и сферы жизни через дома.
        </p>
      )}
    </section>
  );
}
