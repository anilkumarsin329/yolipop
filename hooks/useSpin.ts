import { useRef, type PointerEvent } from "react";
import type { ShowcaseState } from "@/components/three/ShowcaseStage";

/** Horizontal drag to rotate. Vertical swipes still scroll the page (pair with touch-action: pan-y). */
export function useSpin() {
  const state = useRef<ShowcaseState>({ t: 0, spin: 0, velocity: 0, dragging: false });
  const last = useRef(0);
  const end = () => {
    state.current.dragging = false;
  };
  const handlers = {
    onPointerDown: (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("a,button,label,input")) return;
      state.current.dragging = true;
      state.current.velocity = 0;
      last.current = e.clientX;
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e: PointerEvent) => {
      if (!state.current.dragging) return;
      const d = (e.clientX - last.current) * 0.009;
      last.current = e.clientX;
      state.current.spin += d;
      state.current.velocity = d;
    },
    onPointerUp: end,
    onPointerCancel: end,
  };
  return { state, handlers };
}
