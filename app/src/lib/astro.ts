// Расчёт натальной карты: Swiss Ephemeris (WASM) + дома + аспекты.
import SwissEph from 'swisseph-wasm';
import type { City } from './cities';
import { localToUtc, utcDecimalHours } from './time';
import { ASPECTS, angleBetween } from './zodiac';

let swePromise: Promise<SwissEph> | null = null;

export function getSwe(): Promise<SwissEph> {
  if (!swePromise) {
    const swe = new SwissEph();
    swePromise = swe.initSwissEph()
      .then(() => swe)
      .catch((error) => {
        // Сбрасываем rejected-инициализацию: следующий расчёт запускает initSwissEph заново,
        // иначе один сбой загрузки WASM ломал бы все расчёты до перезагрузки страницы.
        swePromise = null;
        throw error;
      });
  }
  return swePromise;
}

export interface BirthData {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  timeKnown: boolean;
  city: City;
}

export interface PlanetPosition {
  key: string;
  name: string;
  glyph: string;
  longitude: number;
  speed: number;
  retrograde: boolean;
  house: number | null;
}

export interface AspectHit {
  a: string;
  b: string;
  glyphA: string;
  glyphB: string;
  name: string;
  glyph: string;
  orb: number;
  color: string;
}

export interface NatalChart {
  utcDate: Date;
  planets: PlanetPosition[];
  houseCusps: number[] | null; // 12 куспидов, градусы
  asc: number | null;
  mc: number | null;
  wholeSignFallback: boolean;
  aspects: AspectHit[];
}

const PLANET_DEFS = [
  { key: 'sun', name: 'Солнце', glyph: '☉', se: 'SE_SUN' },
  { key: 'moon', name: 'Луна', glyph: '☽', se: 'SE_MOON' },
  { key: 'mercury', name: 'Меркурий', glyph: '☿', se: 'SE_MERCURY' },
  { key: 'venus', name: 'Венера', glyph: '♀', se: 'SE_VENUS' },
  { key: 'mars', name: 'Марс', glyph: '♂', se: 'SE_MARS' },
  { key: 'jupiter', name: 'Юпитер', glyph: '♃', se: 'SE_JUPITER' },
  { key: 'saturn', name: 'Сатурн', glyph: '♄', se: 'SE_SATURN' },
  { key: 'uranus', name: 'Уран', glyph: '♅', se: 'SE_URANUS' },
  { key: 'neptune', name: 'Нептун', glyph: '♆', se: 'SE_NEPTUNE' },
  { key: 'pluto', name: 'Плутон', glyph: '♇', se: 'SE_PLUTO' },
  { key: 'node', name: 'Северный узел', glyph: '☊', se: 'SE_TRUE_NODE' },
] as const;

function houseOf(longitude: number, cusps: number[]): number {
  for (let i = 0; i < 12; i++) {
    const start = cusps[i];
    const end = cusps[(i + 1) % 12];
    const span = ((end - start) % 360 + 360) % 360;
    const diff = ((longitude - start) % 360 + 360) % 360;
    if (diff < span) return i + 1;
  }
  return 1;
}

export async function calculateNatalChart(birth: BirthData): Promise<NatalChart> {
  const swe = await getSwe();
  const { city } = birth;
  // При неизвестном времени — условный полдень, дома не считаем.
  const hour = birth.timeKnown ? birth.hour : 12;
  const minute = birth.timeKnown ? birth.minute : 0;
  const utcDate = localToUtc(birth.year, birth.month, birth.day, hour, minute, city.tz);
  const jd = swe.julday(
    utcDate.getUTCFullYear(),
    utcDate.getUTCMonth() + 1,
    utcDate.getUTCDate(),
    utcDecimalHours(utcDate),
  );

  let houseCusps: number[] | null = null;
  let asc: number | null = null;
  let mc: number | null = null;
  let wholeSignFallback = false;

  if (birth.timeKnown) {
    try {
      const h = swe.houses(jd, city.lat, city.lng, 'P');
      houseCusps = Array.from(h.cusps.slice(1, 13));
      asc = h.ascmc[0];
      mc = h.ascmc[1];
    } catch {
      // Placidus не определён за полярным кругом — целознаковые дома.
      const h = swe.houses(jd, city.lat, city.lng, 'W');
      houseCusps = Array.from(h.cusps.slice(1, 13));
      asc = h.ascmc[0];
      mc = h.ascmc[1];
      wholeSignFallback = true;
    }
  }

  const planets: PlanetPosition[] = PLANET_DEFS.map((def) => {
    const seId = (swe as unknown as Record<string, number>)[def.se];
    const result = swe.calc_ut(jd, seId, swe.SEFLG_SWIEPH | swe.SEFLG_SPEED);
    const longitude = result[0];
    const speed = result[3];
    return {
      key: def.key,
      name: def.name,
      glyph: def.glyph,
      longitude,
      speed,
      retrograde: def.key === 'node' ? true : speed < 0,
      house: houseCusps ? houseOf(longitude, houseCusps) : null,
    };
  });

  const aspects: AspectHit[] = [];
  for (let i = 0; i < planets.length; i++) {
    for (let j = i + 1; j < planets.length; j++) {
      const angle = angleBetween(planets[i].longitude, planets[j].longitude);
      for (const asp of ASPECTS) {
        const orb = Math.abs(angle - asp.angle);
        if (orb <= asp.orb) {
          aspects.push({
            a: planets[i].name,
            b: planets[j].name,
            glyphA: planets[i].glyph,
            glyphB: planets[j].glyph,
            name: asp.name,
            glyph: asp.glyph,
            orb,
            color: asp.color,
          });
          break;
        }
      }
    }
  }
  aspects.sort((x, y) => x.orb - y.orb);

  return { utcDate, planets, houseCusps, asc, mc, wholeSignFallback, aspects };
}
