// Кодирование данных рождения в URL — шаринг карты без сервера.
import type { BirthData } from './astro';
import type { City } from './cities';

export function birthToParams(birth: BirthData): URLSearchParams {
  const params = new URLSearchParams();
  const d = `${birth.year}-${String(birth.month).padStart(2, '0')}-${String(birth.day).padStart(2, '0')}`;
  params.set('d', d);
  params.set('tk', birth.timeKnown ? '1' : '0');
  if (birth.timeKnown) {
    params.set('t', `${String(birth.hour).padStart(2, '0')}:${String(birth.minute).padStart(2, '0')}`);
  }
  params.set('c', birth.city.name);
  if (birth.city.region) params.set('r', birth.city.region);
  params.set('lat', String(birth.city.lat));
  params.set('lng', String(birth.city.lng));
  params.set('tz', birth.city.tz);
  return params;
}

export function birthFromParams(params: URLSearchParams): BirthData | null {
  const d = params.get('d');
  const name = params.get('c');
  const tz = params.get('tz');
  const latRaw = params.get('lat');
  const lngRaw = params.get('lng');
  // Отсутствующие или пустые координаты не считаем нулём: иначе Number(null)=0 давал бы (0, 0).
  if (!d || !name || !tz || latRaw === null || lngRaw === null || latRaw.trim() === '' || lngRaw.trim() === '') return null;
  const lat = Number(latRaw);
  const lng = Number(lngRaw);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d);
  if (!match) return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  if (year < 1800 || year > 2400 || month < 1 || month > 12 || day < 1 || day > 31) return null;
  // Календарная дата: 31 февраля или 31 апреля не существует — JS иначе молча перекидывает на следующий месяц.
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (probe.getUTCFullYear() !== year || probe.getUTCMonth() !== month - 1 || probe.getUTCDate() !== day) return null;
  try {
    // Проверяем, что таймзона валидна для Intl.
    new Intl.DateTimeFormat('ru', { timeZone: tz });
  } catch {
    return null;
  }
  const timeKnown = params.get('tk') !== '0';
  const t = params.get('t') ?? '12:00';
  const tm = /^(\d{1,2}):(\d{2})$/.exec(t);
  if (!tm) return null;
  const hour = Number(tm[1]);
  const minute = Number(tm[2]);
  if (hour > 23 || minute > 59) return null;

  const city: City = {
    name,
    region: params.get('r') ?? '',
    lat,
    lng,
    tz,
    population: 0,
    alt: '',
  };
  return { year, month, day, hour, minute, timeKnown, city };
}
