import { ASPECTS_GUIDE_PATH, GUIDE_PATH, HOUSES_GUIDE_PATH, SYNASTRY_GUIDE_PATH } from '@/lib/seo';

export default function GuidePromo() {
  return (
    <section className="mx-auto mt-12 max-w-3xl border-t border-border pt-8">
      <h2 className="font-display text-2xl text-foreground">Хочешь сначала разобраться в основах?</h2>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
        Подробные руководства объясняют планеты, знаки, дома и аспекты без сложного жаргона —
        и помогают понять, что именно ты увидишь в своём разборе.
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
        <a
          href={GUIDE_PATH}
          className="inline-flex min-h-11 items-center rounded-lg border border-primary/60 px-5 font-medium text-primary transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Руководство для начинающих
        </a>
        <a
          href={HOUSES_GUIDE_PATH}
          className="inline-flex min-h-11 items-center font-medium text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Планеты в 12 домах →
        </a>
        <a
          href={ASPECTS_GUIDE_PATH}
          className="inline-flex min-h-11 items-center font-medium text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Аспекты планет →
        </a>
        <a
          href={SYNASTRY_GUIDE_PATH}
          className="inline-flex min-h-11 items-center font-medium text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Совместимость по картам →
        </a>
      </div>
    </section>
  );
}
