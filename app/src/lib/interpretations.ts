// Сборка текстов толкований по ключу планеты, знаку и дому.
import type { NatalChart } from './astro';
import { ASC_IN_SIGN, MOON_IN_SIGN, SUN_IN_SIGN } from './texts/luminaries';
import { HOUSE_LABELS, PLANET_IN_HOUSE } from './texts/houses';
import {
  JUPITER_IN_SIGN,
  MARS_IN_SIGN,
  MERCURY_IN_SIGN,
  SATURN_IN_SIGN,
  VENUS_IN_SIGN,
} from './texts/personal';
import { NEPTUNE_IN_SIGN, NODE_IN_SIGN, PLUTO_IN_SIGN, URANUS_IN_SIGN } from './texts/outer';

const TEXTS: Record<string, string[]> = {
  sun: SUN_IN_SIGN,
  moon: MOON_IN_SIGN,
  mercury: MERCURY_IN_SIGN,
  venus: VENUS_IN_SIGN,
  mars: MARS_IN_SIGN,
  jupiter: JUPITER_IN_SIGN,
  saturn: SATURN_IN_SIGN,
  uranus: URANUS_IN_SIGN,
  neptune: NEPTUNE_IN_SIGN,
  pluto: PLUTO_IN_SIGN,
  node: NODE_IN_SIGN,
};

export function planetText(key: string, signIndex: number): string | null {
  return TEXTS[key]?.[signIndex] ?? null;
}

export function planetHouseText(key: string, house: number | null): string | null {
  return house ? PLANET_IN_HOUSE[key]?.[house - 1] ?? null : null;
}

export interface HouseReading {
  key: string;
  name: string;
  house: number;
  label: string;
  text: string;
}

const HOUSE_PLANET_ORDER = ['sun', 'moon', 'venus', 'mars', 'mercury', 'jupiter', 'saturn'];
const HOUSE_BASE_WEIGHT: Record<string, number> = {
  sun: 5,
  moon: 4,
  venus: 3,
  mars: 3,
  mercury: 2,
  jupiter: 2,
  saturn: 2,
};

// В основной портрет идут четыре самые заметные темы. Остальные дома доступны
// в подробном разборе по планетам, чтобы не превращать текст в длинный список.
export function buildHouseReadings(chart: NatalChart): HouseReading[] {
  const candidates = HOUSE_PLANET_ORDER.flatMap((key, order) => {
    const planet = chart.planets.find((p) => p.key === key);
    const house = planet?.house;
    if (!planet || !house) return [];
    return [{ planet, house, order }];
  });
  const countByHouse = new Map<number, number>();
  for (const candidate of candidates) {
    countByHouse.set(candidate.house, (countByHouse.get(candidate.house) ?? 0) + 1);
  }
  const closeAspectPlanets = new Set(
    chart.aspects.filter((a) => a.orb <= 2.5).flatMap((a) => [a.a, a.b]),
  );

  return candidates
    .map((candidate) => ({
      ...candidate,
      score:
        HOUSE_BASE_WEIGHT[candidate.planet.key] +
        ((countByHouse.get(candidate.house) ?? 0) >= 2 ? 2 : 0) +
        ([1, 4, 7, 10].includes(candidate.house) ? 1 : 0) +
        (closeAspectPlanets.has(candidate.planet.name) ? 1 : 0),
    }))
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, 4)
    .map(({ planet, house }) => ({
      key: planet.key,
      name: planet.name,
      house,
      label: HOUSE_LABELS[house - 1],
      text: PLANET_IN_HOUSE[planet.key][house - 1],
    }));
}

export function buildOuterHouseReadings(chart: NatalChart): HouseReading[] {
  return ['uranus', 'neptune', 'pluto'].flatMap((key) => {
    const planet = chart.planets.find((p) => p.key === key);
    const house = planet?.house;
    if (!planet || !house) return [];
    return [{
      key,
      name: planet.name,
      house,
      label: HOUSE_LABELS[house - 1],
      text: PLANET_IN_HOUSE[key][house - 1],
    }];
  });
}

export function buildNodeHouseReading(chart: NatalChart): HouseReading | null {
  const planet = chart.planets.find((p) => p.key === 'node');
  const house = planet?.house;
  if (!planet || !house) return null;
  return {
    key: 'node',
    name: planet.name,
    house,
    label: HOUSE_LABELS[house - 1],
    text: PLANET_IN_HOUSE.node[house - 1],
  };
}

export function ascText(signIndex: number): string {
  return ASC_IN_SIGN[signIndex];
}

export const PLANET_ROLES: Record<string, string> = {
  sun: 'ядро личности',
  moon: 'чувства и потребности',
  mercury: 'мышление и речь',
  venus: 'чувства и вкус',
  mars: 'действие и энергия',
  jupiter: 'рост и удача',
  saturn: 'уроки и зрелость',
  uranus: 'новаторство, тема поколения',
  neptune: 'мечты и вдохновение, тема поколения',
  pluto: 'трансформации, тема поколения',
  node: 'вектор развития',
};
