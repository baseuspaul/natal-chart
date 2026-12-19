import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import BirthForm from '@/components/BirthForm';
import Faq from '@/components/Faq';
import Results from '@/components/Results';
import { calculateNatalChart, type BirthData, type NatalChart } from '@/lib/astro';
import { birthFromParams, birthToParams } from '@/lib/share';

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ chart: NatalChart; birth: BirthData } | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const restored = useRef(false);

  // Открытие по ссылке с данными: считаем карту сразу.
  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    const birth = birthFromParams(searchParams);
    if (birth) void handleSubmit(birth);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (result) resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [result]);

  async function handleSubmit(birth: BirthData) {
    setLoading(true);
    setError('');
    try {
      const chart = await calculateNatalChart(birth);
      setResult({ chart, birth });
      // Сохраняем данные в URL: карта переживает перезагрузку, ссылку можно переслать.
      setSearchParams(birthToParams(birth), { replace: true });
    } catch (e) {
      console.error(e);
      setError('Не получилось рассчитать карту. Проверь данные и попробуй ещё раз.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-4 pb-16 sm:px-6">
      <header className="flex items-center justify-between py-6">
        <span className="font-display text-xl tracking-wide text-primary">Астра</span>
        <span className="text-xs text-muted-foreground sm:text-sm">бесплатно · без регистрации</span>
      </header>

      <main className="flex-1">
        <section className="py-10 text-center sm:py-16">
          <h1 className="mx-auto max-w-2xl font-display text-4xl leading-tight text-foreground sm:text-5xl">
            Натальная карта по дате рождения
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Точный расчёт положения планет, домов и аспектов — по астрономическим
            эфемеридам Swiss Ephemeris. Все данные остаются на твоём устройстве.
          </p>
        </section>

        <section className="mx-auto max-w-xl rounded-2xl border border-border bg-card/80 p-5 backdrop-blur sm:p-8">
          <BirthForm loading={loading} onSubmit={handleSubmit} />
          {error && <p role="alert" className="mt-4 text-sm text-[#e08a8a]">{error}</p>}
          <p className="mt-5 text-center text-xs leading-relaxed text-muted-foreground">
            Таймзоны учитываются с историей перевода стрелок — включая Россию 2011–2014 годов.
          </p>
        </section>

        <section className="mx-auto mt-12 grid max-w-2xl gap-4 text-sm text-muted-foreground sm:grid-cols-3">
          <div className="rounded-xl border border-border/60 p-4">
            <p className="mb-1 font-medium text-foreground">Точная астрономия</p>
            Те же эфемериды, что использует astro.com — эталон астрологических расчётов.
          </div>
          <div className="rounded-xl border border-border/60 p-4">
            <p className="mb-1 font-medium text-foreground">Приватность</p>
            Расчёт выполняется в браузере. Дата и место рождения никуда не отправляются.
          </div>
          <div className="rounded-xl border border-border/60 p-4">
            <p className="mb-1 font-medium text-foreground">Города РФ и СНГ</p>
            Более 4000 городов с русскими названиями и историческими часовыми поясами.
          </div>
        </section>

        <Faq />

        <div ref={resultsRef} className="min-w-0 scroll-mt-6">
          {result && (
            <section className="mt-16">
              <Results chart={result.chart} birth={result.birth} />
            </section>
          )}
        </div>
      </main>

      <footer className="mt-16 border-t border-border/60 pt-6 text-center text-xs leading-relaxed text-muted-foreground">
        <p>Астра — натальная карта онлайн. Расчёты: Swiss Ephemeris (Astrodienst). География: GeoNames и Wikidata.</p>
        <p className="mt-2">Сервис носит справочный характер и не заменяет консультацию профессионального астролога.</p>
      </footer>
    </div>
  );
}
