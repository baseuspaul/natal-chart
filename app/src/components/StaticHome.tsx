import Faq from './Faq';
import GuidePromo from './GuidePromo';
import PlanetSignCatalog from './PlanetSignCatalog';
import { FeatureCards, Hero } from './LandingSections';

// Статическое содержимое для build-time prerender. Интерактивная форма сюда
// сознательно не входит: без JavaScript она была бы мёртвым контролом.
export default function StaticHome() {
  return (
    <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-4 pb-16 sm:px-6">
      <header className="flex items-center justify-between py-6">
        <span className="font-display text-xl tracking-wide text-primary">Астра</span>
        <span className="text-xs text-muted-foreground sm:text-sm">бесплатно · без регистрации</span>
      </header>
      <main className="flex-1">
        <Hero />
        <section className="mx-auto max-w-xl rounded-2xl border border-border bg-card/80 p-5 text-center backdrop-blur sm:p-8">
          <h2 className="font-display text-2xl text-foreground">Расчёт выполняется в браузере</h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            Для интерактивной формы нужен JavaScript. Дата, время и город рождения
            обрабатываются локально — без аккаунта и серверной базы данных.
          </p>
        </section>
        <FeatureCards />
        <Faq />
        <GuidePromo />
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
