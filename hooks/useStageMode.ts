import { useSyncExternalStore } from "react";

let cached: boolean | undefined;

function canRender3D() {
  if (cached !== undefined) return cached;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return (cached = false);
  // Very small devices and data-saver visitors get the still artwork.
  const { deviceMemory = 4, connection } = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (deviceMemory <= 2 || connection?.saveData) return (cached = false);
  return (cached = "WebGL2RenderingContext" in window && "DecompressionStream" in window);
}

const never = () => () => {};
/** True when this browser should try the 3D scenes; `Stage` handles a failed start. False on the server and for reduced motion. */
export const useStageMode = () => useSyncExternalStore(never, canRender3D, () => false);
