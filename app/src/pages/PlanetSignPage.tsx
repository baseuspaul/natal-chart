import { ASPECTS_GUIDE_PATH, GUIDE_PATH, HOUSES_GUIDE_PATH, SYNASTRY_GUIDE_PATH } from '@/lib/seo';
import { PLANET_SIGN_PAGES, planetSignFaq, type PlanetSignPageData } from '@/lib/planetSignPages';
import { GLYPH_FONT, SIGNS, SIGNS_PREP } from '@/lib/zodiac';
import { getPlanetSignDeep } from '@/lib/texts/planetSignDeep';

const articleSection = 'grid gap-4 text-base leading-relaxed text-foreground/90';
const articleHeading = 'font-display text-2xl text-primary sm:text-3xl';
const linkStyle = 'text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

export default function PlanetSignPage({ page }: { page: PlanetSignPageData }) {
  const { planet, signIndex } = page;
  const sign = SIGNS[signIndex];
  const namePrep = SIGNS_PREP[signIndex];
  const planetName = planet.name === 'Асцендент' ? 'Асцендент' : planet.name;
  const text = planet.texts[signIndex];
  const deep = getPlanetSignDeep(planet.key, signIndex);
  const faq = planetSignFaq(page);

  const samePlanet = PLANET_SIGN_PAGES.filter((p) => p.planet.key === planet.key);
  const sameSign = PLANET_SIGN_PAGES.filter((p) => p.signIndex === signIndex && p.planet.key !== planet.key);

  return (
    <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-4 pb-16 sm:px-6">
      <header className="flex items-center justify-between gap-4 py-6">
        <a href="/" className="font-display text-xl tracking-wide text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Астра</a>
        <a href="/" className="inline-flex min-h-11 items-center text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">← К расчёту карты</a>
      </header>

      <main className="flex-1">
        <article className="mx-auto max-w-3xl py-10 sm:py-14">
          <header className="border-b border-border pb-8">
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="text-2xl text-primary" style={{ fontFamily: GLYPH_FONT }}>{planet.glyph}</span>
              <span>{sign.glyph} {sign.name}</span>
            </p>
            <h1 className="mt-3 font-display text-4xl leading-tight text-foreground sm:text-5xl">
              {planet.name} в {namePrep}
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              Значение положения в натальной карте: как проявляется {planet.theme} — в характере,
              отношениях и делах. Разбор простым языком, без запугиваний и буквальных предсказаний.
            </p>
          </header>

          <div className="mt-10 grid gap-12">
            <section className={articleSection}>
              <h2 className={articleHeading}>Как проявляется {planet.name} в {namePrep}</h2>
              <p className="rounded-xl border border-primary/40 bg-card p-5 text-lg leading-relaxed text-foreground">{text}</p>
            </section>

            {deep ? (
              <>
                <section className={articleSection}>
                  <h2 className={articleHeading}>В чём сила {planet.name} в {namePrep}</h2>
                  <p>{deep.strength}</p>
                </section>

                <section className={articleSection}>
                  <h2 className={articleHeading}>Где возникают сложности</h2>
                  <p>{deep.challenge}</p>
                </section>

                <section className={articleSection}>
                  <h2 className={articleHeading}>{planet.name} в {namePrep} в отношениях</h2>
                  <p>{deep.love}</p>
                </section>

                <section className={articleSection}>
                  <h2 className={articleHeading}>В работе и делах</h2>
                  <p>{deep.work}</p>
                </section>

                <section className="rounded-2xl border border-primary/40 bg-card/80 p-6 sm:p-7">
                  <div className="grid gap-3 text-base leading-relaxed text-foreground/90">
                    <h2 className={articleHeading}>Что с этим делать</h2>
                    <p>{deep.advice}</p>
                  </div>
                </section>

                <section className={articleSection}>
                  <h2 className={articleHeading}>Знак, дом и аспекты: как читать точнее</h2>
                  <p>
                    Знак отвечает на вопрос «как?», дом — «где?». Дом, в котором стоит эта точка,
                    покажет сферу жизни, где тема звучит громче всего, а аспекты — с какими другими
                    частями личности она взаимодействует. Полезно начать с
                    <a href={GUIDE_PATH} className={`ml-1 ${linkStyle}`}>основ натальной карты</a>,
                    затем разобраться с
                    <a href={HOUSES_GUIDE_PATH} className={`ml-1 ${linkStyle}`}>домами</a>
                    и <a href={ASPECTS_GUIDE_PATH} className={linkStyle}>аспектами</a>, а для двоих —
                    <a href={SYNASTRY_GUIDE_PATH} className={`ml-1 ${linkStyle}`}>с совместимостью карт</a>.
                  </p>
                </section>
              </>
            ) : (
              <>
                <section className={articleSection}>
                  <p>
                    Планета в знаке — это не событие, а настройка. Она описывает привычный способ, которым
                    человек проживает тему {planet.name === 'Асцендент' ? 'самоподачи' : planet.name.toLowerCase()}: что для него естественно,
                    что требует усилий и где лежит его личный ресурс. Одинаковое положение у двух людей
                    будет выглядеть по-разному — вся остальная карта подстраивает общий сюжет под конкретную жизнь.
                  </p>
                </section>

                <section className={articleSection}>
                  <h2 className={articleHeading}>Как смотреть это положение вместе с остальной картой</h2>
                  <p>
                    Знак отвечает на вопрос «как?», дом — на вопрос «где?». Чтобы картина стала точнее,
                    смотри, в каком доме стоит {planetName.toLowerCase()}, какие аспекты она образует
                    и что показывает управитель знака. Дом подскажет сферу жизни, где тема звучит
                    громче всего, а аспекты — с кем внутри личности она вступает в диалог.
                  </p>
                  <p>
                    Для общей картины полезно начать с
                    <a href={GUIDE_PATH} className={`ml-1 ${linkStyle}`}>основ натальной карты</a>,
                    затем разобраться с
                    <a href={HOUSES_GUIDE_PATH} className={`ml-1 ${linkStyle}`}>домами</a>
                    и <a href={ASPECTS_GUIDE_PATH} className={linkStyle}>аспектами</a>.
                    А если вопрос про двоих — читай про
                    <a href={SYNASTRY_GUIDE_PATH} className={`ml-1 ${linkStyle}`}>совместимость по натальной карте</a>.
                  </p>
                </section>
              </>
            )}

            <section className={articleSection}>
              <h2 className={articleHeading}>Частые вопросы</h2>
              <div className="grid gap-3">
                {faq.map((item) => (
                  <details key={item.q} className="group rounded-xl border border-border bg-card px-5 py-4">
                    <summary className="flex min-h-8 cursor-pointer list-none items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                      <span className="flex-1 font-medium text-foreground">{item.q}</span>
                      <span className="text-muted-foreground transition-transform group-open:rotate-45">+</span>
                    </summary>
                    <p className="mt-3 text-base leading-relaxed text-foreground/90">{item.a}</p>
                  </details>
                ))}
              </div>
            </section>

            <section className={articleSection}>
              <h2 className={articleHeading}>{planet.name} в других знаках</h2>
              <ul className="flex flex-wrap gap-2">
                {samePlanet.map((p) => (
                  <li key={p.path}>
                    <a
                      href={p.path}
                      aria-current={p.path === page.path ? 'page' : undefined}
                      className={`inline-flex min-h-10 items-center rounded-lg border px-4 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        p.path === page.path
                          ? 'border-primary/60 bg-primary/10 text-foreground'
                          : 'border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground'
                      }`}
                    >
                      в {SIGNS_PREP[p.signIndex]}
                    </a>
                  </li>
                ))}
              </ul>
            </section>

            <section className={articleSection}>
              <h2 className={articleHeading}>Другие планеты в {namePrep}</h2>
              <ul className="flex flex-wrap gap-2">
                {sameSign.map((p) => (
                  <li key={p.path}>
                    <a
                      href={p.path}
                      className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-card px-4 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span style={{ fontFamily: GLYPH_FONT }}>{p.planet.glyph}</span>
                      {p.planet.name}
                    </a>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl border border-primary/50 bg-card p-6 text-center sm:p-8">
              <h2 className="font-display text-3xl text-foreground">А где стоит {planetName.toLowerCase()} в твоей карте?</h2>
              <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
                «Астра» рассчитает положение всех планет в знаках и домах, соберёт единый разбор
                и покажет главные темы твоей карты. Бесплатно, без регистрации и с локальной
                обработкой данных.
              </p>
              <a
                href="/"
                className="mt-6 inline-flex min-h-12 items-center rounded-lg bg-primary px-7 font-semibold text-primary-foreground transition-all hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Рассчитать натальную карту
              </a>
            </section>
          </div>
        </article>
      </main>

      <footer className="mt-12 border-t border-border/60 pt-6 text-center text-xs leading-relaxed text-muted-foreground">
        <p>Астра — натальная карта онлайн. Расчёты: Swiss Ephemeris (Astrodienst). География: GeoNames и Wikidata.</p>
        <p className="mt-2">Сервис носит справочный характер и не заменяет консультацию профессионального астролога.</p>
      </footer>
    </div>
  );
}
