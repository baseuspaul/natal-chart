import { GUIDE_PATH } from '@/lib/seo';

export default function GuidePromo() {
  return (
    <section className="mx-auto mt-12 max-w-3xl border-t border-border pt-8">
      <h2 className="font-display text-2xl text-foreground">Хочешь сначала разобраться в основах?</h2>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
        Подробное руководство объясняет планеты, знаки, дома и аспекты без сложного жаргона —
        и помогает понять, что именно ты увидишь в своём разборе.
      </p>
      <a
        href={GUIDE_PATH}
        className="mt-5 inline-flex min-h-11 items-center rounded-lg border border-primary/60 px-5 font-medium text-primary transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        Читать руководство для начинающих
      </a>
    </section>
  );
}
