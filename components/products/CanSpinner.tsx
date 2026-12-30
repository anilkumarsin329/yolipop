"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import { MoveHorizontal } from "lucide-react";
import type { FlavourKey } from "@/config/flavours";
import { useSpin } from "@/hooks/useSpin";
import { useVisibleMount } from "@/hooks/useVisibleMount";

const ShowcaseStage = dynamic(() => import("@/components/three/ShowcaseStage"), { ssr: false, loading: () => <p className="label grid h-full place-items-center">Loading the 3D can</p> });

export function CanSpinner({ flavour }: { flavour: FlavourKey }) {
  const ref = useRef<HTMLDivElement>(null);
  const { state, handlers } = useSpin();
  const { mounted, active } = useVisibleMount(ref, true, 0);
  return (
    <div ref={ref} {...handlers} className="absolute inset-0 cursor-grab touch-pan-y select-none active:cursor-grabbing">
      {mounted && <ShowcaseStage state={state} flavour={flavour} active={active} fallback={<p className="label grid h-full place-items-center">3D isn&apos;t available on this device</p>} />}
      <p className="label pointer-events-none absolute inset-x-0 bottom-5 flex items-center justify-center gap-2">
        <MoveHorizontal size={18} strokeWidth={2.6} aria-hidden /> Drag to spin
      </p>
    </div>
  );
}
