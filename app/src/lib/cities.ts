// Офлайн-база городов РФ/СНГ (GeoNames): автодополнение без внешних API.

export interface City {
  name: string;
  region: string;
  lat: number;
  lng: number;
  tz: string;
  population: number;
  alt: string;
}

type CityRow = [string, string, number, number, string, number, string, string];

let citiesPromise: Promise<City[]> | null = null;

function loadCities(): Promise<City[]> {
  if (!citiesPromise) {
    citiesPromise = fetch('data/cities.json')
      .then((r) => {
        if (!r.ok) throw new Error('Не удалось загрузить базу городов');
        return r.json() as Promise<CityRow[]>;
      })
      .then((rows) =>
        rows.map(([name, region, lat, lng, tz, population, , alt]) => ({
          name,
          region,
          lat,
          lng,
          tz,
          population,
          alt,
        })),
      )
      .catch((error) => {
        // Не кэшируем отклонённый промис: после сбоя сети пользователь может повторить попытку.
        citiesPromise = null;
        throw error;
      });
  }
  return citiesPromise;
}

/** Поиск по русскому и латинскому названию: сначала с начала слова, крупные города выше. */
export async function searchCities(query: string, limit = 8): Promise<City[]> {
  const cities = await loadCities();
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const starts: City[] = [];
  const contains: City[] = [];
  for (const c of cities) {
    const names = [c.name.toLowerCase(), ...c.alt.toLowerCase().split('|').filter(Boolean)];
    if (names.some((n) => n.startsWith(q))) starts.push(c);
    else if (names.some((n) => n.includes(q))) contains.push(c);
    if (starts.length > 60 && contains.length > 60) break;
  }
  starts.sort((a, b) => b.population - a.population);
  contains.sort((a, b) => b.population - a.population);
  return [...starts, ...contains].slice(0, limit);
}

export function cityLabel(city: City): string {
  return city.region ? `${city.name}, ${city.region}` : city.name;
}
