import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import BirthForm from '@/components/BirthForm';
import Faq from '@/components/Faq';
import GuidePromo from '@/components/GuidePromo';
import PlanetSignCatalog from '@/components/PlanetSignCatalog';
import { FeatureCards, Hero } from '@/components/LandingSections';
import Results from '@/components/Results';
import { calculateNatalChart, type BirthData, type NatalChart } from '@/lib/astro';
import { reachGoal } from '@/lib/metrika';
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
      reachGoal('calc_done');
      // Сохраняем данные в URL: карта переживает перезагрузку, ссылку можно переслать.
      setSearchParams(birthToParams(birth), { replace: true });
    } catch (e) {
      console.error(e);
      reachGoal('calc_error');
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
        <Hero />

        <section className="mx-auto max-w-xl rounded-2xl border border-border bg-card/80 p-5 backdrop-blur sm:p-8">
          <BirthForm loading={loading} onSubmit={handleSubmit} />
          {error && <p role="alert" className="mt-4 text-sm text-[#e08a8a]">{error}</p>}
          <p className="mt-5 text-center text-xs leading-relaxed text-muted-foreground">
            Таймзоны учитываются с историей перевода стрелок — включая Россию 2011–2014 годов.
          </p>
        </section>

        <FeatureCards />
        <Faq />
        <GuidePromo />

        <div ref={resultsRef} className="min-w-0 scroll-mt-6">
          {result && (
            <section className="mt-16">
              <Results chart={result.chart} birth={result.birth} />
            </section>
          )}
        </div>

        <PlanetSignCatalog />
      </main>

      <footer className="mt-16 border-t border-border/60 pt-6 text-center text-xs leading-relaxed text-muted-foreground">
        <p>Астра — натальная карта онлайн. Расчёты: Swiss Ephemeris (Astrodienst). География: GeoNames и Wikidata.</p>
        <p className="mt-2">Сервис носит справочный характер и не заменяет консультацию профессионального астролога.</p>
        <p className="mt-2"><a href="/o-proekte/" className="underline decoration-border underline-offset-4 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">О проекте</a></p>
      </footer>
    </div>
  );
}
