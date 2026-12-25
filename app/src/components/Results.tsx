import { useState } from 'react';
import type { BirthData, NatalChart } from '@/lib/astro';
import ChartWheel from './ChartWheel';
import Interpretation from './Interpretation';
import ShareButton from './ShareButton';
import { cityLabel } from '@/lib/cities';
import { GLYPH_FONT, SIGNS, formatDegree, signOf } from '@/lib/zodiac';

interface Props {
  chart: NatalChart;
  birth: BirthData;
}

function BigThreeCard({ title, glyph, longitude }: { title: string; glyph: string; longitude: number | null }) {
  return (
    <div className="min-w-0 rounded-xl border border-border bg-card p-3 text-center sm:p-4">
      <p className="text-xs uppercase tracking-widest text-muted-foreground">{title}</p>
      {longitude === null ? (
        <p className="mt-3 text-sm text-muted-foreground">нужно точное время</p>
      ) : (
        <>
          <p className="mt-2 text-3xl text-primary" style={{ fontFamily: GLYPH_FONT }}>{glyph}</p>
          <p className="mt-1 font-display text-lg text-foreground">{SIGNS[signOf(longitude)].name}</p>
          <p className="text-sm text-muted-foreground">{formatDegree(longitude)}</p>
        </>
      )}
    </div>
  );
}

export default function Results({ chart, birth }: Props) {
  const sun = chart.planets.find((p) => p.key === 'sun')!;
  const moon = chart.planets.find((p) => p.key === 'moon')!;
  const dateStr = `${String(birth.day).padStart(2, '0')}.${String(birth.month).padStart(2, '0')}.${birth.year}`;
  const [selectedKey, setSelectedKey] = useState<string>('sun');
  const [showAll, setShowAll] = useState<boolean>(false);

  function handleSelectFromWheel(key: string) {
    setSelectedKey(key);
    setShowAll(false);
    requestAnimationFrame(() => {
      document.getElementById('planet-deep-dive')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  return (
    <div className="grid min-w-0 gap-10">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-3xl text-foreground">Твоя натальная карта</h2>
          <ShareButton />
        </div>
        <p className="mt-2 text-muted-foreground">
          {dateStr}
          {birth.timeKnown ? `, ${String(birth.hour).padStart(2, '0')}:${String(birth.minute).padStart(2, '0')}` : ', время неизвестно'}
          {' · '}
          {cityLabel(birth.city)}
        </p>
        {!birth.timeKnown && (
          <p className="mt-3 rounded-lg border border-border bg-card p-3 text-sm text-muted-foreground">
            Время рождения не указано: позиции планет рассчитаны на 12:00 местного времени,
            дома и асцендент не определяются. Луна за день проходит до 15°, её знак при
            пограничном положении стоит перепроверить с точным временем.
          </p>
        )}
        {chart.wholeSignFallback && (
          <p className="mt-3 rounded-lg border border-border bg-card p-3 text-sm text-muted-foreground">
            Для этой широты система Плацидуса не определена — показаны целознаковые дома.
          </p>
        )}
      </div>

      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <BigThreeCard title="Солнце" glyph={sun.glyph} longitude={sun.longitude} />
        <BigThreeCard title="Луна" glyph={moon.glyph} longitude={moon.longitude} />
        <BigThreeCard title="Асцендент" glyph="ASC" longitude={chart.asc} />
      </div>

      <ChartWheel chart={chart} selectedKey={selectedKey} onSelectPlanet={handleSelectFromWheel} />

      <Interpretation
        chart={chart}
        selectedKey={selectedKey}
        onSelectKey={setSelectedKey}
        showAll={showAll}
        onToggleShowAll={() => setShowAll((v) => !v)}
      />

      <div className="grid gap-8 border-t border-border pt-10 lg:grid-cols-2">
        <section className="min-w-0">
          <h3 className="mb-4 font-display text-2xl text-foreground">Планеты в знаках и домах</h3>
          <div className="overflow-x-auto rounded-xl border border-border">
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
          <p className="mt-2 text-xs text-muted-foreground">R — ретроградная планета. Северный узел почти всегда ретроградный.</p>
        </section>

        <section className="min-w-0">
          <h3 className="mb-4 font-display text-2xl text-foreground">Аспекты</h3>
          {chart.aspects.length === 0 ? (
            <p className="text-sm text-muted-foreground">Мажорных аспектов в заданных орбисах не найдено.</p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-card text-xs uppercase tracking-wider text-muted-foreground">
                    <th className="px-4 py-3 font-medium">Планеты</th>
                    <th className="px-4 py-3 font-medium">Аспект</th>
                    <th className="px-4 py-3 font-medium">Орбис</th>
                  </tr>
                </thead>
                <tbody>
                  {chart.aspects.map((a, i) => (
                    <tr key={i} className="border-b border-border/50 last:border-0">
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        <span className="text-primary" style={{ fontFamily: GLYPH_FONT }}>{a.glyphA}</span>
                        <span className="mx-1.5 text-muted-foreground">—</span>
                        <span className="text-primary" style={{ fontFamily: GLYPH_FONT }}>{a.glyphB}</span>
                        <span className="ml-2 hidden sm:inline text-muted-foreground">{a.a} — {a.b}</span>
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap" style={{ color: a.color }}>{a.name}</td>
                      <td className="px-4 py-2.5 text-muted-foreground">{a.orb.toFixed(1)}°</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
