export function Hero() {
  return (
    <section className="py-10 text-center sm:py-16">
      <h1 className="mx-auto max-w-2xl font-display text-4xl leading-tight text-foreground sm:text-5xl">
        Натальная карта по дате рождения
      </h1>
      <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
        Точный расчёт положения планет, домов и аспектов — по астрономическим
        эфемеридам Swiss Ephemeris. Все данные остаются на твоём устройстве.
      </p>
    </section>
  );
}

export function FeatureCards() {
  return (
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
  );
}
