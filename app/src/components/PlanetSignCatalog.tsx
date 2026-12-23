import { PLANET_SIGN_PLANETS, planetSignPath } from '@/lib/planetSignPages';
import { SIGNS } from '@/lib/zodiac';

const linkStyle =
  'text-sm text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground hover:decoration-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

// Статический каталог ссылок на страницы «планета в знаке». Используется и в
// StaticHome (prerender HTML для роботов), и в интерактивной главной: без
// статичных входящих ссылок 144 страницы образуют «остров» без входа.
export default function PlanetSignCatalog() {
  return (
    <section className="mx-auto mt-12 max-w-4xl border-t border-border pt-8">
      <h2 className="font-display text-2xl text-foreground">Толкования: планеты в знаках</h2>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
        Короткие разборы всех 12 планет и точек в каждом из 12 знаков — можно
        почитать сразу, даже без расчёта своей карты.
      </p>
      <div className="mt-6 grid gap-5">
        {PLANET_SIGN_PLANETS.map((planet) => (
          <div key={planet.key} className="rounded-xl border border-border/70 bg-card/50 p-4">
            <h3 className="font-display text-lg text-foreground">
              <span className="mr-2 text-primary" aria-hidden="true">{planet.glyph}</span>
              {planet.name}
            </h3>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5">
              {SIGNS.map((sign, signIndex) => (
                <li key={sign.name}>
                  <a href={planetSignPath(planet.key, signIndex) ?? undefined} className={linkStyle}>
                    {sign.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
