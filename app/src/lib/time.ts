// Работа с местным временем рождения и историческими таймзонами (IANA tz через Intl).

const dtfCache = new Map<string, Intl.DateTimeFormat>();

function getFormatter(timeZone: string): Intl.DateTimeFormat {
  let dtf = dtfCache.get(timeZone);
  if (!dtf) {
    dtf = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    dtfCache.set(timeZone, dtf);
  }
  return dtf;
}

/** Смещение таймзоны (мс) на конкретный момент — учитывает историю перевода стрелок. */
export function getTimeZoneOffset(timestampMs: number, timeZone: string): number {
  const parts = getFormatter(timeZone).formatToParts(new Date(timestampMs));
  const map: Record<string, string> = {};
  for (const p of parts) map[p.type] = p.value;
  const asUTC = Date.UTC(
    Number(map.year),
    Number(map.month) - 1,
    Number(map.day),
    Number(map.hour) % 24,
    Number(map.minute),
    Number(map.second),
  );
  return asUTC - Math.floor(timestampMs / 1000) * 1000;
}

/** Переводит локальную дату/время в зоне tz в момент UTC. */
export function localToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  timeZone: string,
): Date {
  const local = Date.UTC(year, month - 1, day, hour, minute);
  const offset1 = getTimeZoneOffset(local, timeZone);
  let utc = local - offset1;
  const offset2 = getTimeZoneOffset(utc, timeZone);
  if (offset2 !== offset1) utc = local - offset2;
  return new Date(utc);
}

/** Десятичные часы UT для юлианской даты. */
export function utcDecimalHours(date: Date): number {
  return (
    date.getUTCHours() +
    date.getUTCMinutes() / 60 +
    date.getUTCSeconds() / 3600 +
    date.getUTCMilliseconds() / 3600000
  );
}
