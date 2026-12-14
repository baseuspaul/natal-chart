// Синтез натальной карты в связный текст-эссе.
// Принцип (как у сильных сервисов): не перечислять факторы, а связывать их
// в поведенческий портрет — большая тройка, стеллиумы, доминанта стихии,
// самые точные аспекты личных планет (каждый аспект используется один раз).
import type { AspectHit, NatalChart, PlanetPosition } from './astro';
import { planetText, ascText } from './interpretations';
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

const HOUSE_THEME = [
  'самоподачи и личной силы', 'ресурсов и ценностей', 'общения и ближнего окружения',
  'дома и корней', 'творчества и радости', 'работы и здоровья',
  'партнёрства и союзов', 'глубины и общих ресурсов', 'знаний и дальних горизонтов',
  'карьеры и статуса', 'дружбы и общих планов', 'внутреннего мира и уединения',
];

const ASPECT_ROLES: Record<string, string> = {
  sun: 'самооценка',
  moon: 'привязанности',
  mercury: 'мышление',
  venus: 'чувства',
  mars: 'страсть',
  jupiter: 'оптимизм',
  saturn: 'долг',
  uranus: 'свобода',
  neptune: 'мечты',
  pluto: 'контроль',
  node: 'развитие',
};

const KEY_TO_NAME: Record<string, string> = {
  sun: 'Солнце', moon: 'Луна', mercury: 'Меркурий', venus: 'Венера',
  mars: 'Марс', jupiter: 'Юпитер', saturn: 'Сатурн', uranus: 'Уран',
  neptune: 'Нептун', pluto: 'Плутон', node: 'Северный узел',
};

const NAME_TO_KEY = Object.fromEntries(Object.entries(KEY_TO_NAME).map(([k, v]) => [v, k]));

// Творительный падеж: «с Марсом», «с Венерой».
const PLANET_INSTR: Record<string, string> = {
  Солнце: 'Солнцем', Луна: 'Луной', Меркурий: 'Меркурием', Венера: 'Венерой',
  Марс: 'Марсом', Юпитер: 'Юпитером', Сатурн: 'Сатурном', Уран: 'Ураном',
  Нептун: 'Нептуном', Плутон: 'Плутоном', 'Северный узел': 'Северным узлом',
};

// Дательный падеж: «к Урану», «к Венере».
const PLANET_DAT: Record<string, string> = {
  Солнце: 'Солнцу', Луна: 'Луне', Меркурий: 'Меркурию', Венера: 'Венере',
  Марс: 'Марсу', Юпитер: 'Юпитеру', Сатурн: 'Сатурну', Уран: 'Урану',
  Нептун: 'Нептуну', Плутон: 'Плутону', 'Северный узел': 'Северному узлу',
};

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

function aspectSentence(aspect: AspectHit): string {
  const roleA = ASPECT_ROLES[NAME_TO_KEY[aspect.a]];
  const roleB = ASPECT_ROLES[NAME_TO_KEY[aspect.b]];
  const pair = `${roleA} и ${roleB}`;
  switch (aspect.name) {
    case 'Соединение':
      return `${aspect.a} соединяется с ${PLANET_INSTR[aspect.b]}: ${pair} у тебя работают как одно целое — разделить их почти невозможно.`;
    case 'Квадрат':
      return `${aspect.a} в квадрате к ${PLANET_DAT[aspect.b]}: ${pair} время от времени сталкиваются. Это не дефект, а двигатель: именно здесь ты больше всего растёшь.`;
    case 'Оппозиция':
      return `${aspect.a} в оппозиции к ${PLANET_DAT[aspect.b]}: ${pair} тянут в разные стороны. Твоя задача — не выбирать одно в ущерб другому, а научиться договариваться с собой.`;
    case 'Трин':
      return `${aspect.a} в трине с ${PLANET_INSTR[aspect.b]}: ${pair} поддерживают друг друга без усилий — это твой природный ресурс.`;
    default:
      return `${aspect.a} в секстиле с ${PLANET_INSTR[aspect.b]}: ${pair} легко находят общий язык, особенно когда ты действуешь осознанно.`;
  }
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

  // Каждый аспект упоминаем один раз во всём портрете.
  const used = new Set<AspectHit>();
  function pickAspect(keys: string[], maxOrb = 2.5): AspectHit | null {
    const names = keys.map((k) => KEY_TO_NAME[k]);
    const hit = chart.aspects.find(
      (a) => a.orb <= maxOrb && !used.has(a) && (names.includes(a.a) || names.includes(a.b)),
    );
    if (hit) used.add(hit);
    return hit ?? null;
  }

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
  const feelings: string[] = [planetText('venus', signOf(venus.longitude))!];
  const venusAspect = pickAspect(['venus', 'moon']);
  if (venusAspect) feelings.push(aspectSentence(venusAspect));
  if (moon.house) {
    feelings.push(
      `Эмоциональный центр твоей карты — ${moon.house}-й дом, сфера ${HOUSE_THEME[moon.house - 1]}. Именно сюда имеет смысл возвращаться, когда накрывает: здесь ты восстанавливаешься сильнее всего.`,
    );
  }
  sections.push({ title: 'Как ты чувствуешь и любишь', paragraphs: feelings });

  // 3. Мышление и действие
  const action: string[] = [
    `${planetText('mercury', signOf(mercury.longitude))!} ${planetText('mars', signOf(mars.longitude))!}`,
  ];
  const marsAspect = pickAspect(['mars', 'mercury', 'sun']);
  if (marsAspect) action.push(aspectSentence(marsAspect));
  if (sun.house) {
    action.push(
      `Твоя главная арена самореализации — ${sun.house}-й дом, сфера ${HOUSE_THEME[sun.house - 1]}: здесь Солнце обещает наибольшую отдачу, когда ты вкладываешься по-настоящему.`,
    );
  }
  sections.push({ title: 'Как ты думаешь и действуешь', paragraphs: action });

  // 4. Рост и опора
  const growth: string[] = [
    `${planetText('jupiter', signOf(jupiter.longitude))!} ${planetText('saturn', signOf(saturn.longitude))!}`,
  ];
  const saturnAspect = pickAspect(['saturn']);
  if (saturnAspect) growth.push(aspectSentence(saturnAspect));
  growth.push(planetText('node', signOf(node.longitude))!);
  sections.push({ title: 'Опора и точки роста', paragraphs: growth });

  return sections;
}
