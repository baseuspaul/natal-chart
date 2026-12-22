// События-цели Яндекс.Метрики. Счётчик грузится в index.html; здесь — безопасная
// обёртка: если Метрика ещё не поднялась или заблокирована, приложение не падает.
declare global {
  interface Window {
    ym?: (counterId: number, method: string, ...args: unknown[]) => void;
  }
}

export const METRIKA_ID = 115225674;

export function reachGoal(goal: string) {
  try {
    window.ym?.(METRIKA_ID, 'reachGoal', goal);
  } catch {
    // Метрика недоступна — событие теряем, работа сайта не страдает.
  }
}
