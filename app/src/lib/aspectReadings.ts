import type { AspectHit, NatalChart } from './astro';
import { PERSONAL_ASPECT_TEXTS, type AspectKind } from './texts/aspects';

const NAME_TO_KEY: Record<string, string> = {
  Солнце: 'sun', Луна: 'moon', Меркурий: 'mercury', Венера: 'venus',
  Марс: 'mars', Юпитер: 'jupiter', Сатурн: 'saturn', Уран: 'uranus',
  Нептун: 'neptune', Плутон: 'pluto', 'Северный узел': 'node',
};

const PERSONAL_ORDER = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn'];
const ASPECT_KIND: Record<string, AspectKind> = {
  Соединение: 'conjunction',
  Секстиль: 'sextile',
  Квадрат: 'square',
  Трин: 'trine',
  Оппозиция: 'opposition',
};
const MAX_ORB: Record<string, number> = {
  Соединение: 8,
  Секстиль: 4.5,
  Квадрат: 6.5,
  Трин: 6.5,
  Оппозиция: 8,
};
const ROLES: Record<string, string> = {
  sun: 'самооценка и воля',
  moon: 'чувства и привязанности',
  mercury: 'мышление и речь',
  venus: 'нежность и ценности',
  mars: 'действие и страсть',
  jupiter: 'оптимизм и расширение',
  saturn: 'дисциплина и ответственность',
  uranus: 'свобода и обновление',
  neptune: 'воображение и идеалы',
  pluto: 'глубина и контроль',
  node: 'вектор развития',
};

export interface AspectReading {
  a: string;
  b: string;
  glyph: string;
  name: string;
  orb: number;
  text: string;
}

function personalPairKey(keyA: string, keyB: string): string | null {
  const indexA = PERSONAL_ORDER.indexOf(keyA);
  const indexB = PERSONAL_ORDER.indexOf(keyB);
  if (indexA < 0 || indexB < 0) return null;
  return indexA <= indexB ? `${keyA}:${keyB}` : `${keyB}:${keyA}`;
}

function fallbackText(aspect: AspectHit, keyA: string, keyB: string): string {
  const pair = `«${ROLES[keyA]}» и «${ROLES[keyB]}»`;
  switch (ASPECT_KIND[aspect.name]) {
    case 'conjunction':
      return `Темы ${pair} у тебя работают как единый импульс: одна быстро включает другую. Осознанность помогает использовать эту силу по выбору, а не на автомате.`;
    case 'sextile':
      return `Темы ${pair} легко поддерживают друг друга, когда ты делаешь небольшой сознательный шаг. Здесь возможности раскрываются через практику, а не через ожидание идеальных условий.`;
    case 'square':
      return `Темы ${pair} периодически сталкиваются и не дают остаться в привычной колее. Это напряжение становится ресурсом, когда ты называешь конфликт честно и переводишь его в конкретное действие.`;
    case 'trine':
      return `Темы ${pair} поддерживают друг друга почти без усилий. Это природная опора, которую легко не замечать; осознанное использование превращает её в устойчивый талант.`;
    default:
      return `Темы ${pair} тянут тебя в разные стороны, особенно через контакт с другими людьми. Задача не выбрать одно навсегда, а выстроить рабочий баланс между ними.`;
  }
}

export function aspectText(aspect: AspectHit): string {
  const keyA = NAME_TO_KEY[aspect.a];
  const keyB = NAME_TO_KEY[aspect.b];
  const pairKey = personalPairKey(keyA, keyB);
  const specific = pairKey
    ? PERSONAL_ASPECT_TEXTS[pairKey]?.[ASPECT_KIND[aspect.name]]
    : undefined;
  return specific ?? fallbackText(aspect, keyA, keyB);
}

export function buildAspectReadings(chart: NatalChart): AspectReading[] {
  const candidates = chart.aspects.map((aspect, index) => {
    const keyA = NAME_TO_KEY[aspect.a];
    const keyB = NAME_TO_KEY[aspect.b];
    const personalCount = Number(PERSONAL_ORDER.includes(keyA)) + Number(PERSONAL_ORDER.includes(keyB));
    const pairKey = personalPairKey(keyA, keyB);
    const hasSpecificText = Boolean(
      pairKey && PERSONAL_ASPECT_TEXTS[pairKey]?.[ASPECT_KIND[aspect.name]],
    );
    const score =
      aspect.orb / MAX_ORB[aspect.name] +
      (personalCount === 1 ? 0.18 : personalCount === 0 ? 0.8 : 0) +
      (keyA === 'node' || keyB === 'node' ? 0.35 : 0) -
      (hasSpecificText ? 0.12 : 0) -
      (keyA === 'sun' || keyB === 'sun' || keyA === 'moon' || keyB === 'moon' ? 0.04 : 0);
    return { aspect, index, keyA, keyB, score };
  }).sort((a, b) => a.score - b.score || a.aspect.orb - b.aspect.orb || a.index - b.index);

  const selected: typeof candidates = [];
  const selectedSet = new Set<AspectHit>();
  const planetUses = new Map<string, number>();

  // Сначала разнообразие: одна планета не должна занимать весь блок.
  for (const candidate of candidates) {
    if (selected.length >= 4) break;
    if ((planetUses.get(candidate.keyA) ?? 0) >= 2 || (planetUses.get(candidate.keyB) ?? 0) >= 2) continue;
    selected.push(candidate);
    selectedSet.add(candidate.aspect);
    planetUses.set(candidate.keyA, (planetUses.get(candidate.keyA) ?? 0) + 1);
    planetUses.set(candidate.keyB, (planetUses.get(candidate.keyB) ?? 0) + 1);
  }
  // Если кандидатов мало, добираем самые сильные без ограничения повторов.
  for (const candidate of candidates) {
    if (selected.length >= 4) break;
    if (selectedSet.has(candidate.aspect)) continue;
    selected.push(candidate);
    selectedSet.add(candidate.aspect);
  }

  return selected.map(({ aspect }) => ({
    a: aspect.a,
    b: aspect.b,
    glyph: aspect.glyph,
    name: aspect.name,
    orb: aspect.orb,
    text: aspectText(aspect),
  }));
}
