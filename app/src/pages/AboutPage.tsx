import { GUIDE_PATH } from '@/lib/seo';

const articleSection = 'grid gap-4 text-base leading-relaxed text-foreground/90';
const articleHeading = 'font-display text-2xl text-primary sm:text-3xl';
const linkStyle = 'text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

export default function AboutPage() {
  return (
    <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-4 pb-16 sm:px-6">
      <header className="flex items-center justify-between gap-4 py-6">
        <a href="/" className="font-display text-xl tracking-wide text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Астра</a>
        <a href="/" className="inline-flex min-h-11 items-center text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">← К расчёту карты</a>
      </header>

      <main className="flex-1">
        <article className="mx-auto max-w-3xl py-10 sm:py-14">
          <header className="border-b border-border pb-8">
            <h1 className="font-display text-4xl leading-tight text-foreground sm:text-5xl">О проекте</h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              Астра — независимый бесплатный сервис, который считает натальную карту
              и объясняет её простым языком, без мистического запугивания.
            </p>
          </header>

          <div className="mt-10 grid gap-12">
            <section className={articleSection}>
              <h2 className={articleHeading}>Зачем мы это делаем</h2>
              <p>
                Большинство сайтов про натальные карты либо продают «раскрытие судьбы» за деньги,
                либо выдают шаблонные тексты, собранные из справочников. Мы хотели сервис, который
                работает иначе: считает точно, объясняет честно и уважает человека, который
                просто хочет посмотреть на себя с новой стороны.
              </p>
              <p>
                Все разборы написаны как разговор «на ты»: о сильных сторонах и напряжённых местах,
                без категорий «хорошо/плохо» и обязательных катастроф. Положения в карте описывают
                склонности, а не приговор — иначе и быть не может.
              </p>
            </section>

            <section className={articleSection}>
              <h2 className={articleHeading}>Как устроен расчёт</h2>
              <p>
                Карта рассчитывается прямо в браузере по дате, времени и месту рождения.
                Для положений планет используется библиотека Swiss Ephemeris от Astrodienst —
                тот же движок, на котором работают профессиональные астрологические программы.
                Часовые пояса учитываются с историей перевода стрелок, включая российские
                изменения 2011–2014 годов.
              </p>
              <p>
                У нас нет сервера, на который отправляются твои данные рождения: форма, расчёт
                и разбор работают локально на устройстве. Ссылка на карту кодирует только
                введённые данные — она нужна, чтобы поделиться результатом или вернуться к нему.
              </p>
              <p>
                География городов собрана из открытых данных GeoNames и Wikidata — поэтому
                в списке есть не только крупные города, но и небольшие населённые пункты.
              </p>
            </section>

            <section className={articleSection}>
              <h2 className={articleHeading}>Как мы относимся к астрологии</h2>
              <p>
                Мы относимся к ней как к языку символов, а не к точной науке. Натальная карта —
                инструмент самонаблюдения: она не предсказывает события и не заменяет врача,
                психолога или финансового советника. Все разделы сайта носят справочный характер.
              </p>
              <p>
                Если ты только знакомишься с темой, начни с
                <a href={GUIDE_PATH} className={`ml-1 ${linkStyle}`}>руководства по натальной карте</a> —
                там объяснено, из чего состоит карта и как её читать без спешки.
              </p>
            </section>

            <section className={articleSection}>
              <h2 className={articleHeading}>Что дальше</h2>
              <p>
                Сервис развивается: мы добавляем новые разборы положений, статьи
                и улучшаем качество текстов. Проект независимый и некоммерческий —
                рекламы, платных «раскрытий» и продажи данных здесь нет и не будет.
              </p>
            </section>

            <section className="rounded-2xl border border-primary/50 bg-card p-6 text-center sm:p-8">
              <h2 className="font-display text-3xl text-foreground">Попробуй на своей карте</h2>
              <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
                Расчёт занимает несколько секунд. Бесплатно, без регистрации
                и с локальной обработкой данных.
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
