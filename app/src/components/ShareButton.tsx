import { useEffect, useRef, useState } from 'react';
import { reachGoal } from '@/lib/metrika';

export default function ShareButton() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  async function handleShare() {
    const url = window.location.href;
    try {
      // На мобильных — системный шаринг, если доступен.
      if (navigator.share) {
        await navigator.share({ title: 'Моя натальная карта — Астра', url });
        reachGoal('share_click');
        return;
      }
      await navigator.clipboard.writeText(url);
      reachGoal('share_click');
    } catch {
      // Fallback для старых браузеров и отмены системного шаринга.
      try {
        const area = document.createElement('textarea');
        area.value = url;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        area.remove();
      } catch {
        return;
      }
    }
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2500);
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      className="min-h-11 cursor-pointer rounded-lg border border-border bg-secondary px-4 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]"
    >
      {copied ? 'Ссылка скопирована ✓' : 'Поделиться картой'}
    </button>
  );
}
