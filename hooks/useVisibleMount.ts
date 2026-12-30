import { useEffect, useState, type RefObject } from "react";
import { whenQuiet } from "@/lib/quiet";

/**
 * Drives a WebGL canvas. `mounted` turns on in a quiet moment, or when the section is
 * getting close if no quiet moment came first; `active` is true while it is on screen.
 * Next keeps visited pages alive but hidden, so the canvas is dropped on cleanup and
 * rebuilt on return.
 */
export function useVisibleMount(ref: RefObject<HTMLElement | null>, enabled: boolean, pause = 150) {
  const [state, setState] = useState({ mounted: false, active: false });
  useEffect(() => {
    const node = ref.current;
    if (!node || !enabled) return;
    const mount = () => setState((s) => (s.mounted ? s : { ...s, mounted: true }));
    const cancel = whenQuiet(mount, pause);
    // Skips the first report: a section already on screen waits for the quiet moment.
    let first = true;
    const near = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !first) mount();
        first = false;
      },
      { rootMargin: "200% 0px" },
    );
    const seen = new IntersectionObserver(([e]) => setState((s) => ({ ...s, active: e.isIntersecting })), { rootMargin: "5% 0px" });
    near.observe(node);
    seen.observe(node);
    return () => {
      cancel();
      near.disconnect();
      seen.disconnect();
      setState({ mounted: false, active: false });
    };
  }, [ref, enabled, pause]);
  return state;
}
