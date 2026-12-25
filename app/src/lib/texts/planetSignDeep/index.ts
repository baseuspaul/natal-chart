import type { PlanetSignDeep } from './types';
import { SUN_DEEP } from './sun';
import { MOON_DEEP } from './moon';
import { MERCURY_DEEP } from './mercury';
import { VENUS_DEEP } from './venus';
import { MARS_DEEP } from './mars';
import { JUPITER_DEEP } from './jupiter';
import { SATURN_DEEP } from './saturn';
import { URANUS_DEEP } from './uranus';
import { NEPTUNE_DEEP } from './neptune';
import { PLUTO_DEEP } from './pluto';
import { NODE_DEEP } from './node';
import { ASC_DEEP } from './asc';

const BY_PLANET: Record<string, Partial<Record<number, PlanetSignDeep>>> = {
  sun: SUN_DEEP,
  moon: MOON_DEEP,
  mercury: MERCURY_DEEP,
  venus: VENUS_DEEP,
  mars: MARS_DEEP,
  jupiter: JUPITER_DEEP,
  saturn: SATURN_DEEP,
  uranus: URANUS_DEEP,
  neptune: NEPTUNE_DEEP,
  pluto: PLUTO_DEEP,
  node: NODE_DEEP,
  asc: ASC_DEEP,
};

export function getPlanetSignDeep(planetKey: string, signIndex: number): PlanetSignDeep | undefined {
  return BY_PLANET[planetKey]?.[signIndex];
}
