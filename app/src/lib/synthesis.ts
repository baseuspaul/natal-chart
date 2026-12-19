// Синтез натальной карты в связный текст-эссе.
// Большая тройка, стихии, стеллиумы, дома и сильные аспекты образуют разные
// разделы одного портрета; каждый аспект упоминается только один раз.
import type { NatalChart, PlanetPosition } from './astro';
import { buildAspectReadings } from './aspectReadings';
import { planetText, ascText, buildHouseReadings, buildOuterHouseReadings, buildNodeHouseReading } from './interpretations';
import { signOf } from './zodiac';

export interface NarrativeSection {
  title: string;
  paragraphs: string[];
}

const ELEMENTS: Record<string, number[]> = {
  fire: [0, 4, 8],
  earth: [1, 5, 9],
  air: [2, 6, 10],
  water: [3, 7, 11],
};

const ELEMENT_TEXT: Record<string, string> = {
  fire: 'В твоей карте много огня: энтузиазм, импульс и потребность проявляться ведут тебя сильнее холодного расчёта.',
  earth: 'В твоей карте много земли: практичность, терпение и осязаемый результат для тебя важнее громких обещаний.',
  air: 'В твоей карте много воздуха: идеи, общение и лёгкость восприятия — твоя естественная среда.',
  water: 'В твоей карте много воды: чувства, интуиция и глубина переживаний направляют тебя не меньше, чем логика.',
};

const SIGN_THEME = [
  'действие и независимость', 'стабильность и ресурсы', 'общение и знания',
  'дом и чувства', 'творчество и самовыражение', 'мастерство и порядок',
  'отношения и гармония', 'глубина и трансформации', 'смысл и расширение горизонтов',
  'цели и структура', 'свобода и новые идеи', 'воображение и сострадание',
];

function joinNames(names: string[]): string {
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} и ${names[names.length - 1]}`;
}

function dominantElement(planets: PlanetPosition[]): string | null {
  const classic = planets.filter((p) => p.key !== 'node');
  const counts: Record<string, number> = { fire: 0, earth: 0, air: 0, water: 0 };
  for (const p of classic) {
    const sign = signOf(p.longitude);
    for (const [el, signs] of Object.entries(ELEMENTS)) {
      if (signs.includes(sign)) counts[el]++;
    }
  }
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  return top[1] >= 4 ? top[0] : null;
}

function findStellium(planets: PlanetPosition[]): { sign: number; names: string[] } | null {
  const classic = planets.filter((p) => p.key !== 'node');
  const bySign = new Map<number, string[]>();
  for (const p of classic) {
    const sign = signOf(p.longitude);
    bySign.set(sign, [...(bySign.get(sign) ?? []), p.name]);
  }
  for (const [sign, names] of bySign) {
    if (names.length >= 3) return { sign, names };
  }
  return null;
}

export function buildNarrative(chart: NatalChart): NarrativeSection[] {
  const byKey = new Map(chart.planets.map((p) => [p.key, p]));
  const sun = byKey.get('sun')!;
  const moon = byKey.get('moon')!;
  const mercury = byKey.get('mercury')!;
  const venus = byKey.get('venus')!;
  const mars = byKey.get('mars')!;
  const jupiter = byKey.get('jupiter')!;
  const saturn = byKey.get('saturn')!;
  const node = byKey.get('node')!;

  // 1. Общий портрет
  const portrait: string[] = [];
  portrait.push(planetText('sun', signOf(sun.longitude))!);
  portrait.push(
    `При этом твоя эмоциональная природа устроена иначе, чем можно подумать с первого взгляда. ${planetText('moon', signOf(moon.longitude))!}`,
  );
  if (chart.asc !== null) {
    const sameElement = ELEMENTS[Object.keys(ELEMENTS).find((el) => ELEMENTS[el].includes(signOf(sun.longitude)))!]
      .includes(signOf(chart.asc));
    portrait.push(
      `${ascText(signOf(chart.asc))} ${
        sameElement
          ? 'Внутреннее и внешнее у тебя редко спорят: люди видят примерно того же человека, какой ты есть на самом деле.'
          : 'Из-за этого окружающие не сразу узнают тебя настоящего: первое впечатление и твоя глубинная натура заметно различаются, и близкие открывают тебя заново.'
      }`,
    );
  }
  const element = dominantElement(chart.planets);
  if (element) portrait.push(ELEMENT_TEXT[element]);
  const stellium = findStellium(chart.planets);
  if (stellium) {
    portrait.push(
      `Отдельная сюжетная линия твоей карты — скопление планет: ${joinNames(stellium.names)} стоят в одном знаке. Тема «${SIGN_THEME[stellium.sign]}» звучит у тебя не фоном, а одним из главных мотивов жизни.`,
    );
  }
  const sections: NarrativeSection[] = [{ title: 'Общий портрет', paragraphs: portrait }];

  // 2. Чувства и отношения
  sections.push({
    title: 'Как ты чувствуешь и любишь',
    paragraphs: [planetText('venus', signOf(venus.longitude))!],
  });

  // 3. Мышление и действие
  sections.push({
    title: 'Как ты думаешь и действуешь',
    paragraphs: [
      `${planetText('mercury', signOf(mercury.longitude))!} ${planetText('mars', signOf(mars.longitude))!}`,
    ],
  });

  // 4. Дома: четыре самые заметные сферы проявления личных планет.
  const houses = buildHouseReadings(chart);
  if (houses.length > 0) {
    sections.push({
      title: 'Где это проявляется',
      paragraphs: houses.map(
        (reading) => `${reading.name} · ${reading.house}-й дом — ${reading.label}. ${reading.text}`,
      ),
    });
  }

  // 5. Аспекты: самые точные личные взаимодействия без повторения в других блоках.
  const aspects = buildAspectReadings(chart);
  if (aspects.length > 0) {
    sections.push({
      title: 'Как взаимодействуют части твоей личности',
      paragraphs: aspects.map(
        (reading) => `${reading.a} ${reading.glyph} ${reading.b} · ${reading.name.toLowerCase()}, орбис ${reading.orb.toFixed(1)}°. ${reading.text}`,
      ),
    });
  }

  // 6. Рост и опора: личные уроки и долгосрочный фон внешних планет.
  const outerHouses = buildOuterHouseReadings(chart);
  const nodeHouse = buildNodeHouseReading(chart);
  sections.push({
    title: 'Опора и точки роста',
    paragraphs: [
      `${planetText('jupiter', signOf(jupiter.longitude))!} ${planetText('saturn', signOf(saturn.longitude))!}`,
      ...outerHouses.map(
        (reading) => `${reading.name} · ${reading.house}-й дом — ${reading.label}. ${reading.text}`,
      ),
      ...(nodeHouse
        ? [`${nodeHouse.name} · ${nodeHouse.house}-й дом — ${nodeHouse.label}. ${nodeHouse.text}`]
        : []),
      planetText('node', signOf(node.longitude))!,
    ],
  });

  return sections;
}
