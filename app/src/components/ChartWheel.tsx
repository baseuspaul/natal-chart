import type { NatalChart } from '@/lib/astro';
import { GLYPH_FONT, SIGNS } from '@/lib/zodiac';

const CX = 360;
const CY = 360;

const GOLD = '#d9b36c';
const GOLD_DIM = 'rgba(217,179,108,0.35)';
const INK_FAINT = '#8a86a8';

export default function ChartWheel({ chart }: { chart: NatalChart }) {
  // Асцендент — на левом горизонте (9 часов). Без домов — 0° Овна слева.
  const rotation = chart.asc ?? 0;
  const angleOf = (lon: number) => ((lon - rotation + 180) * Math.PI) / 180;
  const point = (lon: number, r: number) => ({
    x: CX + r * Math.cos(angleOf(lon)),
    y: CY - r * Math.sin(angleOf(lon)),
  });

  let lineSeq = 0;
  const line = (lonA: number, rA: number, lonB: number, rB: number, props: Record<string, unknown>) => {
    const a = point(lonA, rA);
    const b = point(lonB, rB);
    const { key, ...rest } = props;
    return <line key={(key as string) ?? `ln-${lineSeq++}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} {...rest} />;
  };

  // Разводим глифы планет, чтобы не наезжали друг на друга.
  const sorted = [...chart.planets].sort((a, b) => a.longitude - b.longitude);
  const MIN_GAP = 8;
  const display = sorted.map((p) => p.longitude);
  for (let i = 1; i < display.length; i++) {
    if (display[i] < display[i - 1] + MIN_GAP) display[i] = display[i - 1] + MIN_GAP;
  }
  const overflow = display[display.length - 1] - (display[0] + 360 - MIN_GAP);
  if (overflow > 0) for (let i = 0; i < display.length; i++) display[i] -= overflow / 2;

  const ticks = [];
  for (let d = 0; d < 360; d++) {
    const major = d % 5 === 0;
    ticks.push(line(d, 290, d, major ? 302 : 296, {
      stroke: GOLD_DIM,
      strokeWidth: major ? 1.2 : 0.6,
    }));
  }

  return (
    <svg viewBox="0 0 720 720" className="mx-auto w-full max-w-[620px]" role="img" aria-label="Колесо натальной карты">
      {/* Внешние кольца */}
      <circle cx={CX} cy={CY} r={350} fill="none" stroke={GOLD} strokeWidth={1.4} />
      <circle cx={CX} cy={CY} r={290} fill="none" stroke={GOLD} strokeWidth={1} />
      <circle cx={CX} cy={CY} r={140} fill="none" stroke={GOLD_DIM} strokeWidth={0.8} />
      {ticks}

      {/* Знаки зодиака */}
      {SIGNS.map((sign, i) => {
        const boundary = i * 30;
        const mid = boundary + 15;
        const glyphPos = point(mid, 321);
        return (
          <g key={sign.name}>
            {line(boundary, 290, boundary, 350, { stroke: GOLD_DIM, strokeWidth: 1 })}
            <text
              x={glyphPos.x}
              y={glyphPos.y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={30}
              fill={GOLD}
              fontFamily={GLYPH_FONT}
            >
              {sign.glyph}
            </text>
          </g>
        );
      })}

      {/* Дома */}
      {chart.houseCusps?.map((cusp, i) => {
        const next = chart.houseCusps![(i + 1) % 12];
        const span = ((next - cusp) % 360 + 360) % 360;
        const mid = point(cusp + span / 2, 122);
        const isAngle = i === 0 || i === 9;
        return (
          <g key={`house-${i}`}>
            {line(cusp, 140, cusp, 290, {
              stroke: isAngle ? GOLD : GOLD_DIM,
              strokeWidth: isAngle ? 1.8 : 0.9,
            })}
            <text x={mid.x} y={mid.y} textAnchor="middle" dominantBaseline="central" fontSize={14} fill={INK_FAINT}>
              {i + 1}
            </text>
          </g>
        );
      })}

      {/* Метки ASC / MC */}
      {chart.asc !== null && (
        <text x={point(chart.asc, 268).x} y={point(chart.asc, 268).y} textAnchor="middle" dominantBaseline="central" fontSize={15} fill={GOLD} fontWeight={600}>
          ASC
        </text>
      )}
      {chart.mc !== null && (
        <text x={point(chart.mc, 268).x} y={point(chart.mc, 268).y} textAnchor="middle" dominantBaseline="central" fontSize={15} fill={GOLD} fontWeight={600}>
          MC
        </text>
      )}

      {/* Аспекты */}
      {chart.aspects.map((asp, i) => {
        const pa = chart.planets.find((p) => p.name === asp.a)!;
        const pb = chart.planets.find((p) => p.name === asp.b)!;
        return line(pa.longitude, 140, pb.longitude, 140, {
          key: `asp-${i}`,
          stroke: asp.color,
          strokeWidth: 1.1,
          opacity: 0.45,
        });
      })}

      {/* Планеты */}
      {sorted.map((p, i) => {
        const label = point(display[i], 232);
        const leaderStart = point(display[i], 252);
        const leaderEnd = point(p.longitude, 288);
        return (
          <g key={p.key}>
            <line x1={leaderStart.x} y1={leaderStart.y} x2={leaderEnd.x} y2={leaderEnd.y} stroke={GOLD_DIM} strokeWidth={0.9} />
            <circle cx={label.x} cy={label.y} r={17} fill="#14132b" stroke={GOLD_DIM} strokeWidth={0.8} />
            <text x={label.x} y={label.y} textAnchor="middle" dominantBaseline="central" fontSize={21} fill={GOLD} fontFamily={GLYPH_FONT}>
              {p.glyph}
            </text>
            {p.retrograde && p.key !== 'node' && (
              <text x={label.x + 15} y={label.y - 13} fontSize={11} fill="#e08a8a">R</text>
            )}
          </g>
        );
      })}

      {/* Центр */}
      <text x={CX} y={CY} textAnchor="middle" dominantBaseline="central" fontSize={30} fill={GOLD_DIM} fontFamily={GLYPH_FONT}>
        ✧
      </text>
    </svg>
  );
}
