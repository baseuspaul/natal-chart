// Справочники зодиака, планет и аспектов (русские названия, глифы, форматирование).

export const SIGNS = [
  { name: 'Овен', glyph: '♈' },
  { name: 'Телец', glyph: '♉' },
  { name: 'Близнецы', glyph: '♊' },
  { name: 'Рак', glyph: '♋' },
  { name: 'Лев', glyph: '♌' },
  { name: 'Дева', glyph: '♍' },
  { name: 'Весы', glyph: '♎' },
  { name: 'Скорпион', glyph: '♏' },
  { name: 'Стрелец', glyph: '♐' },
  { name: 'Козерог', glyph: '♑' },
  { name: 'Водолей', glyph: '♒' },
  { name: 'Рыбы', glyph: '♓' },
] as const;

// Предложный падеж для заголовков: «Солнце в Близнецах».
export const SIGNS_PREP = [
  'Овне', 'Тельце', 'Близнецах', 'Раке', 'Льве', 'Деве',
  'Весах', 'Скорпионе', 'Стрельце', 'Козероге', 'Водолее', 'Рыбах',
] as const;

export const GLYPH_FONT = "'Segoe UI Symbol', 'Noto Sans Symbols 2', 'DejaVu Sans', serif";

export function signOf(longitude: number): number {
  return Math.floor(((longitude % 360) + 360) % 360 / 30);
}

export function degreeInSign(longitude: number): number {
  return ((longitude % 360) + 360) % 360 % 30;
}

/** 14°32′ — градусы и минуты внутри знака. */
export function formatDegree(longitude: number): string {
  const d = degreeInSign(longitude);
  const deg = Math.floor(d);
  const min = Math.round((d - deg) * 60);
  if (min === 60) return `${deg + 1}°00′`;
  return `${deg}°${String(min).padStart(2, '0')}′`;
}

export const ASPECTS = [
  { angle: 0, name: 'Соединение', glyph: '☌', orb: 8, color: '#d9b36c' },
  { angle: 60, name: 'Секстиль', glyph: '⚹', orb: 4.5, color: '#7fc8a9' },
  { angle: 90, name: 'Квадрат', glyph: '□', orb: 6.5, color: '#e08a8a' },
  { angle: 120, name: 'Трин', glyph: '△', orb: 6.5, color: '#8fb8e8' },
  { angle: 180, name: 'Оппозиция', glyph: '☍', orb: 8, color: '#e08a8a' },
] as const;

export function angleBetween(a: number, b: number): number {
  const diff = Math.abs(((a - b) % 360 + 360) % 360);
  return Math.min(diff, 360 - diff);
}
