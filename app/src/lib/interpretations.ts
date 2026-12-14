// Сборка текстов толкований по ключу планеты и индексу знака.
import { ASC_IN_SIGN, MOON_IN_SIGN, SUN_IN_SIGN } from './texts/luminaries';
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
