import type { NatalChart } from '@/lib/astro';
import { PLANET_ROLES, ascText, planetHouseText, planetText } from '@/lib/interpretations';
import { HOUSE_LABELS } from '@/lib/texts/houses';
import { getPlanetSignDeep } from '@/lib/texts/planetSignDeep';
import { planetSignPath } from '@/lib/planetSignPages';
import { buildNarrative } from '@/lib/synthesis';
import { GLYPH_FONT, SIGNS, SIGNS_PREP, formatDegree, signOf } from '@/lib/zodiac';

interface InterpretationProps {
  chart: NatalChart;
  selectedKey: string;
  onSelectKey: (key: string) => void;
  showAll: boolean;
  onToggleShowAll: () => void;
}

interface PlanetItem {
  key: string;
  name: string;
  shortName: string;
  glyph: string;
  longitude: number;
  house: number | null;
  retrograde: boolean;
}

const SHORT_TILE_NAMES: Record<string, string> = {
  sun: 'Солнце',
  moon: 'Луна',
  mercury: 'Меркурий',
  venus: 'Венера',
  mars: 'Марс',
  jupiter: 'Юпитер',
  saturn: 'Сатурн',
  uranus: 'Уран',
  neptune: 'Нептун',
  pluto: 'Плутон',
  node: 'Узел Сев.',
  asc: 'Асц.',
};

function PlanetDetailCard({
  item,
  showNav,
  onPrev,
  onNext,
  prevItem,
  nextItem,
  position,
  total,
}: {
  item: PlanetItem;
  showNav: boolean;
  onPrev?: () => void;
  onNext?: () => void;
  prevItem?: PlanetItem;
  nextItem?: PlanetItem;
  position?: number;
  total?: number;
}) {
  const sign = signOf(item.longitude);
  const houseText = planetHouseText(item.key, item.house);
  const deep = getPlanetSignDeep(item.key, sign);
  const signText = item.key === 'asc' ? ascText(sign) : planetText(item.key, sign);
  const role = item.key === 'asc' ? 'первое впечатление и стиль входа в жизнь' : PLANET_ROLES[item.key];

  return (
    <article
      data-card={item.key}
      id={showNav ? 'active-planet-card' : undefined}
      className="min-w-0 scroll-mt-5 rounded-2xl border border-border bg-card p-4 sm:p-6"
    >
      <div className="flex items-center gap-3.5 border-b border-border/60 pb-4 sm:gap-4 sm:pb-5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-primary/40 bg-primary/10 text-2xl text-primary sm:h-14 sm:w-14 sm:text-3xl" style={{ fontFamily: GLYPH_FONT }}>
          {item.glyph}
        </div>
        <div className="min-w-0">
          <h4 className="font-display text-xl leading-snug text-foreground sm:text-2xl">
            {item.name} в {SIGNS_PREP[sign]}
          </h4>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
            {role}
            {' · '}{formatDegree(item.longitude)}
            {item.house ? ` · ${item.house}-й дом` : ''}
            {item.retrograde && item.key !== 'node' ? ' · ретроградная' : ''}
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-5">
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

        {houseText && item.house && (
          <div className="rounded-xl border border-border/70 bg-background/40 p-4">
            <h5 className="mb-2 font-display text-lg text-foreground">
              Сфера дома: {item.house}-й дом — {HOUSE_LABELS[item.house - 1]}
            </h5>
            <p className="text-base leading-relaxed text-foreground/90">{houseText}</p>
          </div>
        )}

        {item.key !== 'asc' && planetSignPath(item.key, sign) && (
          <p>
            <a
              href={planetSignPath(item.key, sign) ?? undefined}
              className="text-sm text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Открыть страницу этого положения отдельно{'\u00A0'}→
            </a>
          </p>
        )}
      </div>

      {showNav && onPrev && onNext && prevItem && nextItem && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 sm:gap-3">
          <button
            type="button"
            onClick={onPrev}
            title={`${prevItem.name} в ${SIGNS_PREP[signOf(prevItem.longitude)]}`}
            className="rounded-full border border-border bg-background/40 px-3 py-2 text-xs font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-4 sm:text-sm"
          >
            ← {prevItem.name}
          </button>
          <span className="order-3 w-full text-center text-xs text-muted-foreground sm:order-none sm:w-auto">
            Позиция {position} из {total}
          </span>
          <button
            type="button"
            onClick={onNext}
            title={`${nextItem.name} в ${SIGNS_PREP[signOf(nextItem.longitude)]}`}
            className="rounded-full border border-primary/40 bg-primary/10 px-3 py-2 text-xs font-medium text-foreground transition-colors hover:border-primary hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-4 sm:text-sm"
          >
            {nextItem.name} →
          </button>
        </div>
      )}
    </article>
  );
}

export default function Interpretation({
  chart,
  selectedKey,
  onSelectKey,
  showAll,
  onToggleShowAll,
}: InterpretationProps) {
  const sections = buildNarrative(chart);
  const planets = chart.planets.filter((p) => planetText(p.key, signOf(p.longitude)));

  const items: PlanetItem[] = [
    ...planets.map((p) => ({
      key: p.key,
      name: p.name,
      shortName: SHORT_TILE_NAMES[p.key] ?? p.name,
      glyph: p.glyph,
      longitude: p.longitude,
      house: p.house,
      retrograde: p.retrograde,
    })),
    ...(chart.asc !== null
      ? [{
          key: 'asc',
          name: 'Асцендент',
          shortName: 'Асц.',
          glyph: '↑',
          longitude: chart.asc,
          house: null,
          retrograde: false,
        }]
      : []),
  ];

  const activeIndex = Math.max(0, items.findIndex((i) => i.key === selectedKey));
  const activeItem = items[activeIndex] ?? items[0];
  const prevIndex = (activeIndex - 1 + items.length) % items.length;
  const nextIndex = (activeIndex + 1) % items.length;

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

      <div id="planet-deep-dive" className="mt-12 max-w-3xl scroll-mt-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="font-display text-2xl text-foreground">Подробный разбор по планетам</h3>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
              {showAll
                ? 'Открыты все положения сразу — можно читать сверху вниз без переключений.'
                : 'Выбери планету ниже или нажми на её кружок на колесе карты — откроется разбор именно твоей связки.'}
            </p>
          </div>
          <button
            type="button"
            data-toggle-all
            onClick={onToggleShowAll}
            className="rounded-full border border-border bg-card px-4 py-2 text-xs font-medium text-foreground transition-colors hover:border-primary/60 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {showAll ? 'Выбирать по одной' : 'Читать все подряд'}
          </button>
        </div>

        {!showAll && activeItem && (
          <div className="mt-5">
            <div
              role="group"
              aria-label="Выбор планеты в твоей карте"
              className="grid grid-cols-4 gap-2 sm:grid-cols-6 sm:gap-2.5"
            >
              {items.map((item) => {
                const isActive = item.key === activeItem.key;
                const s = signOf(item.longitude);
                return (
                  <button
                    key={item.key}
                    type="button"
                    data-tile={item.key}
                    aria-pressed={isActive}
                    title={`${item.name} в ${SIGNS_PREP[s]}`}
                    onClick={() => onSelectKey(item.key)}
                    className={`min-w-0 rounded-xl border px-1 py-2 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-2 sm:py-2.5 ${
                      isActive
                        ? 'border-primary bg-primary/15 shadow-[0_0_24px_rgba(217,179,108,0.14)]'
                        : 'border-border bg-card hover:border-primary/50 hover:bg-card/70'
                    }`}
                  >
                    <span className="flex items-center justify-center gap-1 whitespace-nowrap text-[11px] font-medium leading-tight text-foreground sm:text-xs">
                      <span className="text-sm text-primary sm:text-base" style={{ fontFamily: GLYPH_FONT }}>{item.glyph}</span>
                      <span>{item.shortName}</span>
                    </span>
                    <span className="mt-1 block truncate text-[10px] text-muted-foreground sm:text-[11px]">
                      {SIGNS[s].name}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4">
              <PlanetDetailCard
                key={activeItem.key}
                item={activeItem}
                showNav
                onPrev={() => {
                  onSelectKey(items[prevIndex].key);
                  setTimeout(() => document.getElementById('active-planet-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
                }}
                onNext={() => {
                  onSelectKey(items[nextIndex].key);
                  setTimeout(() => document.getElementById('active-planet-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
                }}
                prevItem={items[prevIndex]}
                nextItem={items[nextIndex]}
                position={activeIndex + 1}
                total={items.length}
              />
            </div>
          </div>
        )}

        {showAll && (
          <div className="mt-5 grid gap-4">
            {items.map((item) => (
              <PlanetDetailCard key={item.key} item={item} showNav={false} />
            ))}
          </div>
        )}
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
