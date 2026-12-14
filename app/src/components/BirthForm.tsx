import { useEffect, useRef, useState } from 'react';
import type { BirthData } from '@/lib/astro';
import { cityLabel, searchCities, type City } from '@/lib/cities';

interface Props {
  loading: boolean;
  onSubmit: (birth: BirthData) => void;
}

export default function BirthForm({ loading, onSubmit }: Props) {
  const [date, setDate] = useState('');
  const [time, setTime] = useState('12:00');
  const [timeKnown, setTimeKnown] = useState(true);
  const [query, setQuery] = useState('');
  const [city, setCity] = useState<City | null>(null);
  const [suggestions, setSuggestions] = useState<City[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [error, setError] = useState('');
  const searchSeq = useRef(0);
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (debounce.current) clearTimeout(debounce.current);
  }, []);

  function handleQueryChange(value: string) {
    setQuery(value);
    setCity(null);
    setActive(-1);
    if (debounce.current) clearTimeout(debounce.current);
    if (value.trim().length < 2) {
      setSuggestions([]);
      setOpen(false);
      return;
    }
    debounce.current = setTimeout(async () => {
      const seq = ++searchSeq.current;
      try {
        const found = await searchCities(value);
        if (seq !== searchSeq.current) return;
        setSuggestions(found);
        setOpen(true);
      } catch {
        if (seq === searchSeq.current) setError('Не удалось загрузить базу городов. Обнови страницу.');
      }
    }, 150);
  }

  function pick(c: City) {
    setCity(c);
    setQuery(cityLabel(c));
    setOpen(false);
    setSuggestions([]);
    setError('');
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (!open || suggestions.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => (a + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => (a - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault();
      pick(suggestions[active]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
    if (!match) {
      setError('Укажи дату рождения.');
      return;
    }
    const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
    if (year < 1800 || year > 2400) {
      setError('Расчёт доступен для дат с 1800 по 2400 год.');
      return;
    }
    if (!city) {
      setError('Выбери город рождения из списка подсказок.');
      return;
    }
    const [hour, minute] = time.split(':').map(Number);
    onSubmit({ year, month, day, hour, minute, timeKnown, city });
  }

  const inputClass =
    'h-12 w-full rounded-lg border border-input bg-secondary px-4 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40';

  return (
    <form onSubmit={handleSubmit} className="grid gap-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="grid gap-2 text-sm text-muted-foreground">
          Дата рождения
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            min="1800-01-01"
            max="2400-12-31"
            className={`${inputClass} [color-scheme:dark]`}
            required
          />
        </label>
        <label className="grid gap-2 text-sm text-muted-foreground">
          Время рождения
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            disabled={!timeKnown}
            className={`${inputClass} [color-scheme:dark]`}
          />
        </label>
      </div>

      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-muted-foreground">
        <input
          type="checkbox"
          checked={!timeKnown}
          onChange={(e) => setTimeKnown(!e.target.checked)}
          className="h-4 w-4 accent-[#d9b36c]"
        />
        Не знаю точное время рождения
      </label>

      <div className="relative">
        <label className="grid gap-2 text-sm text-muted-foreground">
          Город рождения
          <input
            type="text"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => suggestions.length > 0 && !city && setOpen(true)}
            onBlur={() => setTimeout(() => setOpen(false), 150)}
            placeholder="Начни вводить: Москва, Минск, Алматы…"
            autoComplete="off"
            role="combobox"
            aria-expanded={open}
            aria-controls="city-suggestions"
            aria-activedescendant={active >= 0 ? `city-option-${active}` : undefined}
            className={inputClass}
          />
        </label>
        {open && suggestions.length > 0 && (
          <ul
            id="city-suggestions"
            role="listbox"
            className="absolute z-20 mt-2 max-h-64 w-full overflow-auto rounded-lg border border-border bg-popover py-1 shadow-xl shadow-black/40"
          >
            {suggestions.map((c, i) => (
              <li key={`${c.name}-${c.lat}-${c.lng}`}>
                <button
                  type="button"
                  id={`city-option-${i}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    pick(c);
                  }}
                  onMouseEnter={() => setActive(i)}
                  className={`flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 px-4 py-2 text-left text-base transition-colors ${
                    i === active ? 'bg-accent text-foreground' : 'text-foreground/85'
                  }`}
                >
                  <span>{cityLabel(c)}</span>
                  <span className="text-xs text-muted-foreground">{c.tz.split('/').pop()?.replace('_', ' ')}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {open && suggestions.length === 0 && query.trim().length >= 2 && !city && (
          <p className="mt-2 text-sm text-muted-foreground">Ничего не найдено — проверь написание.</p>
        )}
      </div>

      {error && <p role="alert" className="text-sm text-[#e08a8a]">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="h-13 min-h-12 cursor-pointer rounded-lg bg-primary px-8 text-base font-semibold text-primary-foreground transition-all hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98] disabled:cursor-wait disabled:opacity-60"
      >
        {loading ? 'Считаем звёзды…' : 'Рассчитать карту'}
      </button>
    </form>
  );
}
