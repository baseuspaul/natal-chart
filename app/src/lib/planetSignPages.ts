// Каталог статичных страниц «планета в знаке» для программного SEO.
// Каждая комбинация планеты и знака получает собственный URL с готовым текстом
// из texts/*.ts — новых текстов писать не нужно.
import { ASC_IN_SIGN, MOON_IN_SIGN, SUN_IN_SIGN } from './texts/luminaries';
import {
  JUPITER_IN_SIGN,
  MARS_IN_SIGN,
  MERCURY_IN_SIGN,
  SATURN_IN_SIGN,
  VENUS_IN_SIGN,
} from './texts/personal';
import { NEPTUNE_IN_SIGN, NODE_IN_SIGN, PLUTO_IN_SIGN, URANUS_IN_SIGN } from './texts/outer';
import { PLANET_ROLES } from './interpretations';
import { SIGNS, SIGNS_PREP } from './zodiac';
import { SITE_URL } from './seo';
import { getPlanetSignDeep } from './texts/planetSignDeep';

// URL-слаги знаков: /venera-v-skorpione/.
export const SIGN_SLUGS = [
  'oven', 'telets', 'bliznetsy', 'rak', 'lev', 'deva',
  'vesy', 'skorpion', 'strelets', 'kozerog', 'vodoley', 'ryby',
] as const;

export interface PlanetSignPlanet {
  key: string;
  name: string;
  slug: string;
  glyph: string;
  texts: string[];
  /** Краткое описание темы планеты для вводных абзацев. */
  theme: string;
}

export const PLANET_SIGN_PLANETS: PlanetSignPlanet[] = [
  { key: 'sun', name: 'Солнце', slug: 'solntse', glyph: '☉', texts: SUN_IN_SIGN, theme: 'ядро личности, воля и способ проявляться в мире' },
  { key: 'moon', name: 'Луна', slug: 'luna', glyph: '☽', texts: MOON_IN_SIGN, theme: 'эмоции, потребности и внутренняя безопасность' },
  { key: 'mercury', name: 'Меркурий', slug: 'merkuriy', glyph: '☿', texts: MERCURY_IN_SIGN, theme: 'мышление, речь и способ усваивать информацию' },
  { key: 'venus', name: 'Венера', slug: 'venera', glyph: '♀', texts: VENUS_IN_SIGN, theme: 'чувства, вкус, отношения и то, что человек ценит' },
  { key: 'mars', name: 'Марс', slug: 'mars', glyph: '♂', texts: MARS_IN_SIGN, theme: 'действие, энергия, желания и способ добиваться' },
  { key: 'jupiter', name: 'Юпитер', slug: 'yupiter', glyph: '♃', texts: JUPITER_IN_SIGN, theme: 'рост, удача, масштаб мышления и опора' },
  { key: 'saturn', name: 'Сатурн', slug: 'saturn', glyph: '♄', texts: SATURN_IN_SIGN, theme: 'уроки, зрелость, границы и долгосрочные цели' },
  { key: 'uranus', name: 'Уран', slug: 'uran', glyph: '♅', texts: URANUS_IN_SIGN, theme: 'свобода, обновление и нестандартный взгляд' },
  { key: 'neptune', name: 'Нептун', slug: 'neptun', glyph: '♆', texts: NEPTUNE_IN_SIGN, theme: 'мечты, вдохновение, интуиция и идеалы' },
  { key: 'pluto', name: 'Плутон', slug: 'pluton', glyph: '♇', texts: PLUTO_IN_SIGN, theme: 'трансформации, глубина и обновление' },
  { key: 'node', name: 'Северный узел', slug: 'severnyy-uzel', glyph: '☊', texts: NODE_IN_SIGN, theme: 'вектор развития и направление роста' },
  { key: 'asc', name: 'Асцендент', slug: 'ascedent', glyph: '↑', texts: ASC_IN_SIGN, theme: 'первое впечатление и способ входить в новое' },
];

export interface PlanetSignPageData {
  planet: PlanetSignPlanet;
  signIndex: number;
  path: string;
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  url: string;
}

function buildPages(): PlanetSignPageData[] {
  return PLANET_SIGN_PLANETS.flatMap((planet) =>
    SIGNS.map((_, signIndex) => {
      const path = `/${planet.slug}-v-${SIGN_SLUGS[signIndex]}/`;
      const namePrep = SIGNS_PREP[signIndex];
      const title = `${planet.name} в ${namePrep}: значение в натальной карте — Астра`;
      const description = getPlanetSignDeep(planet.key, signIndex)
        ? `${planet.name} в ${namePrep} в натальной карте: сильные стороны, сложности, отношения и работа простым языком. Бесплатный расчёт своей карты.`
        : `${planet.name} в ${namePrep} в натальной карте: что это значит для ${PLANET_ROLES[planet.key]}. ` +
          'Разбор простым языком и бесплатный расчёт своей карты.';
      return {
        planet,
        signIndex,
        path,
        title,
        description,
        ogTitle: `${planet.name} в ${namePrep} в натальной карте`,
        ogDescription: `${planet.name} в ${namePrep} в натальной карте: разбор простым языком и бесплатный расчёт.`,
        url: new URL(path, SITE_URL).href,
      };
    }),
  );
}

export const PLANET_SIGN_PAGES: PlanetSignPageData[] = buildPages();

export function planetSignPage(pathname: string): PlanetSignPageData | null {
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return PLANET_SIGN_PAGES.find((page) => page.path === path) ?? null;
}

/** URL страницы «планета в знаке» для перелинковки из результатов расчёта. */
export function planetSignPath(planetKey: string, signIndex: number): string | null {
  const planet = PLANET_SIGN_PLANETS.find((p) => p.key === planetKey);
  if (!planet) return null;
  return `/${planet.slug}-v-${SIGN_SLUGS[signIndex]}/`;
}

/** FAQ страницы «планета в знаке» (в разметке и в JSON-LD для пререндера). */
export function planetSignFaq(page: PlanetSignPageData): { q: string; a: string }[] {
  const { planet, signIndex } = page;
  const deep = getPlanetSignDeep(planet.key, signIndex);
  if (deep) {
    return [
      ...deep.faq,
      {
        q: `Как узнать, где стоит ${planet.name === 'Асцендент' ? 'Асцендент' : planet.name} в моей натальной карте?`,
        a: `Рассчитай натальную карту по дате, времени и городу рождения — «Астра» покажет положение всех планет в знаках и домах бесплатно и без регистрации, прямо в браузере.`,
      },
    ];
  }
  const namePrep = SIGNS_PREP[signIndex];
  const signName = SIGNS[signIndex].name;
  const planetName = planet.name === 'Асцендент' ? 'Асцендент' : planet.name;
  return [
    {
      q: `Что значит ${planetName} в ${namePrep} в натальной карте?`,
      a: `Это положение описывает ${planet.theme}. Знак ${signName} задаёт стиль, в котором эти темы проявляются: от особенностей характера до привычных сценариев в отношениях и деле. Это склонность, а не приговор: реальный человек всегда шире любого одного положения.`,
    },
    {
      q: `${planetName} в ${namePrep} — это хорошо или плохо?`,
      a: `В астрологии положения не делят на «хорошие» и «плохие». У каждого есть ресурс и цена: одни дают лёгкость старта, другие — глубину и устойчивость через работу с собой. Полезнее спрашивать не «что меня ждёт», а «какие привычки и потребности во мне включены».`,
    },
    {
      q: `Как узнать, в каком знаке ${planetName.toLowerCase()} в моей карте?`,
      a: `Рассчитай натальную карту по дате, времени и городу рождения — «Астра» покажет положение всех планет в знаках и домах бесплатно и без регистрации, прямо в браузере.`,
    },
  ];
}
