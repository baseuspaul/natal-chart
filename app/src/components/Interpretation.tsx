import type { NatalChart } from '@/lib/astro';
import { PLANET_ROLES, planetHouseText, planetText } from '@/lib/interpretations';
import { planetSignPath } from '@/lib/planetSignPages';
import { buildNarrative } from '@/lib/synthesis';
import { GLYPH_FONT, SIGNS, SIGNS_PREP, signOf } from '@/lib/zodiac';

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

      <details className="group mt-10 max-w-3xl rounded-xl border border-border bg-card px-5 py-4">
        <summary className="flex min-h-8 cursor-pointer list-none items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
          <span className="flex-1 font-medium text-foreground">Толкование по планетам — для тех, кто хочет деталей</span>
          <span className="text-muted-foreground transition-transform group-open:rotate-45">+</span>
        </summary>
        <div className="mt-4 grid gap-3">
          {planets.map((p) => {
            const sign = signOf(p.longitude);
            const houseText = planetHouseText(p.key, p.house);
            return (
              <details key={p.key} className="group/item rounded-lg border border-border/60 px-4 py-3">
                <summary className="flex min-h-8 cursor-pointer list-none items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                  <span className="text-xl text-primary" style={{ fontFamily: GLYPH_FONT }}>{p.glyph}</span>
                  <span className="flex-1">
                    <span className="font-medium text-foreground">{p.name} в {SIGNS_PREP[sign]}</span>
                    <span className="ml-2 hidden text-sm text-muted-foreground sm:inline">{PLANET_ROLES[p.key]}</span>
                  </span>
                  <span className="text-muted-foreground transition-transform group-open/item:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-base leading-relaxed text-foreground/90">{planetText(p.key, sign)}</p>
                {planetSignPath(p.key, sign) && (
                  <p className="mt-3">
                    <a
                      href={planetSignPath(p.key, sign) ?? undefined}
                      className="text-sm text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Подробнее: {p.name} в {SIGNS_PREP[sign]} →
                    </a>
                  </p>
                )}
                {houseText && (
                  <p className="mt-3 border-t border-border/60 pt-3 text-base leading-relaxed text-foreground/90">{houseText}</p>
                )}
                <p className="mt-2 text-xs text-muted-foreground">
                  {SIGNS[sign].name} · {p.house ? `${p.house}-й дом` : 'дом не определён'}
                </p>
              </details>
            );
          })}
        </div>
      </details>

      {chart.asc === null && (
        <p className="mt-6 max-w-3xl rounded-xl border border-dashed border-border p-4 text-sm leading-relaxed text-muted-foreground">
          Укажи точное время рождения — и портрет станет полнее: добавятся асцендент
          (первое впечатление) и сферы жизни через дома.
        </p>
      )}
    </section>
  );
}
