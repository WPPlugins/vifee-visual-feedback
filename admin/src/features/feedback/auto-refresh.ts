/** Calls `tick` every interval while the page is visible, and once right after it becomes visible again. */
export function startAutoRefresh(tick: () => void, options: { intervalMs: number; isPaused: () => boolean }): () => void {
  const run = () => {
    if ('visible' === document.visibilityState && !options.isPaused()) tick();
  };
  const timer = window.setInterval(run, options.intervalMs);
  const onVisibility = () => {
    if ('visible' === document.visibilityState) run();
  };
  document.addEventListener('visibilitychange', onVisibility);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener('visibilitychange', onVisibility);
  };
}
