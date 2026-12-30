/** Runs `task` once the page has loaded, scrolling has paused and the browser is idle. Returns a cancel function. */
export function whenQuiet(task: () => void, pause = 500) {
  let timer = 0;
  let idle = 0;
  let live = true;
  const wait = () => {
    window.clearTimeout(timer);
    if (idle) window.cancelIdleCallback?.(idle);
    timer = window.setTimeout(() => {
      const run = () => {
        if (!live) return;
        stop();
        task();
      };
      if (window.requestIdleCallback) idle = window.requestIdleCallback(run, { timeout: 1200 });
      else run();
    }, pause);
  };
  const stop = () => {
    live = false;
    window.clearTimeout(timer);
    if (idle) window.cancelIdleCallback?.(idle);
    window.removeEventListener("scroll", wait);
    window.removeEventListener("load", wait);
  };
  if (document.readyState === "complete") wait();
  else window.addEventListener("load", wait);
  window.addEventListener("scroll", wait, { passive: true });
  return stop;
}
