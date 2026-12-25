import { useState } from 'react';
import type { NatalChart } from '@/lib/astro';
import { GLYPH_FONT, SIGNS, formatDegree, signOf } from '@/lib/zodiac';

interface ChartReferenceProps {
  chart: NatalChart;
  onSelectPlanet: (key: string) => void;
}

const ELEMENTS = [
  { key: 'fire', name: 'Огонь', trait: 'энтузиазм, инициатива и энергия действия', shortTrait: 'энтузиазм и драйв', color: '#d99a6c' },
  { key: 'earth', name: 'Земля', trait: 'практичность, устойчивость и опора на конкретное', shortTrait: 'практичность и устойчивость', color: '#a3ad7a' },
  { key: 'air', name: 'Воздух', trait: 'мышление, общение и обмен идеями', shortTrait: 'мышление и общение', color: '#b8b4c9' },
  { key: 'water', name: 'Вода', trait: 'чувства, интуиция и эмпатия', shortTrait: 'чувства и интуиция', color: '#7fa0b8' },
] as const;

function joinNames(items: { name: string }[]): string {
  if (items.length === 1) return items[0].name;
  return `${items.slice(0, -1).map((i) => i.name).join(', ')} и ${items[items.length - 1].name}`;
}

const ASPECT_EXPLAINER: Record<string, string> = {
  'Соединение': 'Две темы сливаются и усиливают друг друга.',
  'Секстиль': 'Лёгкие возможности и талант, который хорошо развивается усилием.',
  'Квадрат': 'Трение и вызов — зона роста через работу, а не через избегание.',
  'Трин': 'Естественная гармония и взаимная поддержка двух частей характера.',
  'Оппозиция': 'Полярность и поиск баланса между двумя равно важными желаниями.',
};

export default function ChartReference({ chart, onSelectPlanet }: ChartReferenceProps) {
  const [planetView, setPlanetView] = useState<'tiles' | 'table'>('tiles');
  const [showAllAspects, setShowAllAspects] = useState(false);

  const elements = ELEMENTS.map((el, idx) => ({
    ...el,
    planets: chart.planets.filter((p) => p.key !== 'node' && signOf(p.longitude) % 4 === idx),
  }));
  const maxEl = [...elements].sort((a, b) => b.planets.length - a.planets.length)[0];
  const minEl = [...elements].sort((a, b) => a.planets.length - b.planets.length)[0];
  const sortedAspects = [...chart.aspects].sort((a, b) => a.orb - b.orb);
  const topAspects = sortedAspects.slice(0, 3);

  return (
    <details className="group/ref rounded-2xl border border-border bg-card/50">
      <summary className="flex cursor-pointer list-none flex-wrap items-start justify-between gap-3 px-5 py-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-6 [&::-webkit-details-marker]:hidden">
        <div className="min-w-0">
          <h3 className="font-display text-xl text-foreground sm:text-2xl">Технические детали карты</h3>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted-foreground sm:text-sm">
            Точные градусы планет и домов, баланс стихий и список аспектов — если интересно покопаться глубже
          </p>
        </div>
        <span className="mt-1 rounded-full border border-border bg-background/40 px-3 py-1 text-xs text-muted-foreground transition-transform group-open/ref:rotate-45">+</span>
      </summary>

      <div className="grid gap-8 border-t border-border/60 px-4 py-5 sm:px-6 sm:py-6">
        <section className="min-w-0">
          <h4 className="font-display text-lg text-foreground">Баланс стихий</h4>
          <p className="mt-1 text-xs text-muted-foreground">Распределение 10 планет твоей карты по четырём стихиям</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {elements.map((el) => (
              <div key={el.key} className="rounded-xl border border-border/60 bg-background/40 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-foreground">{el.name}</span>
                  <span className="text-xs text-muted-foreground">{el.planets.length}</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-border/50">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${el.planets.length * 10}%`, backgroundColor: el.color }}
                  />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground" style={{ fontFamily: GLYPH_FONT }}>
                  {el.planets.map((p) => p.glyph).join(' ') || '—'}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm leading-relaxed text-foreground/85">
            {(() => {
              const topCount = maxEl.planets.length;
              const lowCount = minEl.planets.length;
              const top = elements.filter((e) => e.planets.length === topCount);
              const low = elements.filter((e) => e.planets.length === lowCount);
              if (topCount === lowCount) {
                return <>Стихии распределены очень ровно: по {topCount} планеты из 10 в каждой.</>;
              }
              return (
                <>
                  Больше всего: {joinNames(top)} (по {topCount} из 10) — {top.map((e) => e.shortTrait).join(' и ')}.
                  Меньше всего: {joinNames(low)} (по {lowCount}) — {low.map((e) => e.shortTrait).join(' и ')}.
                </>
              );
            })()}
          </p>
        </section>

        <section className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h4 className="font-display text-lg text-foreground">Планеты в знаках и домах</h4>
            <div className="flex overflow-hidden rounded-full border border-border text-xs">
              <button
                type="button"
                data-view-tiles
                onClick={() => setPlanetView('tiles')}
                className={`px-3 py-1.5 transition-colors ${planetView === 'tiles' ? 'bg-primary/15 text-foreground' : 'bg-card text-muted-foreground hover:text-foreground'}`}
              >
                Плитки
              </button>
              <button
                type="button"
                data-view-table
                onClick={() => setPlanetView('table')}
                className={`px-3 py-1.5 transition-colors ${planetView === 'table' ? 'bg-primary/15 text-foreground' : 'bg-card text-muted-foreground hover:text-foreground'}`}
              >
                Таблица
              </button>
            </div>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {planetView === 'tiles'
              ? 'Нажми на планету — её разбор откроется наверху страницы'
              : 'Полная таблица позиций с градусами. R — ретроградная планета; Северный узел почти всегда ретроградный.'}
          </p>

          {planetView === 'tiles' ? (
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {chart.planets.map((p) => {
                const s = signOf(p.longitude);
                return (
                  <button
                    key={p.key}
                    type="button"
                    data-ref-planet={p.key}
                    title={`${p.name} в ${SIGNS[s].name} — открыть разбор`}
                    onClick={() => onSelectPlanet(p.key)}
                    className="min-w-0 rounded-xl border border-border/70 bg-background/40 px-3 py-2.5 text-left transition-colors hover:border-primary/60 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="flex items-center gap-1.5">
                      <span className="text-lg text-primary" style={{ fontFamily: GLYPH_FONT }}>{p.glyph}</span>
                      <span className="truncate text-sm font-medium text-foreground">{p.name}</span>
                      {p.retrograde && p.key !== 'node' && (
                        <span className="text-xs text-[#e08a8a]" title="Ретроградная">R</span>
                      )}
                    </span>
                    <span className="mt-1 block truncate text-xs text-muted-foreground">
                      <span className="mr-1 text-primary/90" style={{ fontFamily: GLYPH_FONT }}>{SIGNS[s].glyph}</span>
                      {SIGNS[s].name} {formatDegree(p.longitude)}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {p.house ? `${p.house}-й дом` : 'дом не определён'}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-card text-xs uppercase tracking-wider text-muted-foreground">
                    <th className="px-4 py-3 font-medium">Планета</th>
                    <th className="px-4 py-3 font-medium">Знак</th>
                    <th className="px-4 py-3 font-medium">Дом</th>
                  </tr>
                </thead>
                <tbody>
                  {chart.planets.map((p) => (
                    <tr key={p.key} className="border-b border-border/50 last:border-0">
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        <span className="mr-2 text-lg text-primary" style={{ fontFamily: GLYPH_FONT }}>{p.glyph}</span>
                        {p.name}
                        {p.retrograde && p.key !== 'node' && <span className="ml-1.5 text-xs text-[#e08a8a]" title="Ретроградная">R</span>}
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        <span className="mr-2 text-primary" style={{ fontFamily: GLYPH_FONT }}>{SIGNS[signOf(p.longitude)].glyph}</span>
                        {SIGNS[signOf(p.longitude)].name} {formatDegree(p.longitude)}
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground">{p.house ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h4 className="font-display text-lg text-foreground">Аспекты</h4>
            {sortedAspects.length > 0 && (
              <span className="text-xs text-muted-foreground">от самых точных по орбису</span>
            )}
          </div>
          {sortedAspects.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">Мажорных аспектов в заданных орбисах не найдено.</p>
          ) : (
            <>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {topAspects.map((a, i) => (
                  <div key={`top-${i}`} className="rounded-xl border border-border/70 bg-background/40 p-3">
                    <div className="flex items-center gap-1.5 text-lg" style={{ fontFamily: GLYPH_FONT }}>
                      <span className="text-primary">{a.glyphA}</span>
                      <span className="text-muted-foreground">—</span>
                      <span className="text-primary">{a.glyphB}</span>
                      <span className="ml-auto text-xs text-muted-foreground">{a.orb.toFixed(1)}°</span>
                    </div>
                    <p className="mt-1.5 text-xs text-muted-foreground">{a.a} — {a.b}</p>
                    <p className="mt-1 text-sm font-medium" style={{ color: a.color }}>{a.name}</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-foreground/75">
                      {ASPECT_EXPLAINER[a.name] ?? ''}
                    </p>
                  </div>
                ))}
              </div>

              <button
                type="button"
                data-all-aspects
                onClick={() => setShowAllAspects((v) => !v)}
                className="mt-3 rounded-full border border-border bg-background/40 px-4 py-2 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
              >
                {showAllAspects ? 'Скрыть полный список ↑' : `Все ${sortedAspects.length} аспектов списком ↓`}
              </button>

              {showAllAspects && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {sortedAspects.map((a, i) => (
                    <div
                      key={`all-${i}`}
                      title={`${a.a} — ${a.b}: ${ASPECT_EXPLAINER[a.name] ?? a.name}`}
                      className="flex items-center gap-1.5 rounded-full border border-border/70 bg-background/40 px-2.5 py-1.5 text-xs"
                    >
                      <span className="text-primary" style={{ fontFamily: GLYPH_FONT }}>{a.glyphA}—{a.glyphB}</span>
                      <span style={{ color: a.color }}>{a.name}</span>
                      <span className="text-muted-foreground">{a.orb.toFixed(1)}°</span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </section>

        <p className="text-xs leading-relaxed text-muted-foreground">
          Подробнее по теме:{' '}
          <a href="/planety-v-domah/" className="underline decoration-border underline-offset-4 hover:text-foreground">Планеты в домах</a>
          {' · '}
          <a href="/aspekty-v-natalnoy-karte/" className="underline decoration-border underline-offset-4 hover:text-foreground">Аспекты в натальной карте</a>
        </p>
      </div>
    </details>
  );
}
