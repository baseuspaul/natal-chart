import { useState } from 'react';
import type { BirthData, NatalChart } from '@/lib/astro';
import ChartWheel from './ChartWheel';
import ChartReference from './ChartReference';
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

      <ChartReference chart={chart} onSelectPlanet={handleSelectFromWheel} />
    </div>
  );
}
