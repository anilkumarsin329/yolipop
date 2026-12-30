"use client";

import { use, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { flavours, type FlavourKey } from "@/config/flavours";
import { clamp, lerp, smoothstep } from "@/lib/utils";
import { Bubbles3D } from "./Bubbles3D";
import { Can } from "./Can";
import { StudioLights } from "./Lights";
import { Stage } from "./Stage";
import { getLabelTexture } from "./textures";

export interface ShowcaseState {
  /** Beat position, 0 to 3 */
  t: number;
  /** Rotation added by dragging, in radians, with leftover velocity */
  spin: number;
  velocity: number;
  dragging: boolean;
}

type Shot = [x: number, y: number, z: number, rx: number, ry: number, rz: number, scale: number];
const wide: Shot[] = [
  [0, -0.05, 0, 0.02, 0, -0.06, 1.12],
  [2.3, -3.7, 2.6, 0.92, 0.5, 0.1, 1.7],
  [-3.3, 0.2, 0.6, 0.35, Math.PI * 2 - 0.35, 0.95, 1.12],
  [0, -0.1, 0, 0.02, Math.PI * 4, 0.06, 1.05],
];
const tall: Shot[] = [
  [0, 0.25, 0, 0.02, 0, -0.06, 0.78],
  [0.35, -1.9, 1, 0.95, 0.4, 0.08, 1.02],
  [0, 0.75, 0, 0.3, Math.PI * 2 - 0.3, 0.85, 0.76],
  [0, 0.35, 0, 0.02, Math.PI * 4, 0.06, 0.74],
];

function Rig({ state, flavour }: { state: React.RefObject<ShowcaseState>; flavour: FlavourKey }) {
  const can = useRef<THREE.Group>(null);
  const t = useRef(state.current.t);
  const narrow = useThree((s) => s.viewport.aspect < 0.9);

  const detail = narrow ? 1280 : 2048;
  // Load all three labels together so switching cans is instant.
  const labels = flavours.map((f) => getLabelTexture(f.key, detail));
  labels.forEach((l) => use(l));

  useFrame(({ clock }, dt) => {
    const s = state.current;
    t.current = THREE.MathUtils.damp(t.current, s.t, 12, Math.min(dt, 0.05));
    if (!s.dragging) {
      s.spin += s.velocity;
      s.velocity *= 0.95;
      // Settle back to the nearest front face (the label repeats every half turn).
      if (Math.abs(s.velocity) < 0.002) s.spin = THREE.MathUtils.damp(s.spin, Math.round(s.spin / Math.PI) * Math.PI, 2, dt);
    }
    if (!can.current) return;
    const shots = narrow ? tall : wide;
    const i = clamp(Math.floor(t.current), 0, shots.length - 2);
    const e = smoothstep(0.2, 0.8, t.current - i);
    const v = shots[i].map((a, k) => lerp(a, shots[i + 1][k], e));
    const time = clock.elapsedTime;
    can.current.position.set(v[0], v[1] + Math.sin(time * 1.1) * 0.08, v[2]);
    can.current.rotation.set(v[3], v[4] + s.spin + Math.sin(time * 0.6) * 0.14, v[5]);
    can.current.scale.setScalar(v[6]);
  });

  return (
    <>
      <StudioLights />
      <group ref={can} position-y={-20}>
        <Can flavour={flavour} detail={detail} wet={!narrow} />
      </group>
      <Bubbles3D count={narrow ? 20 : 48} opacity={() => 0.95} />
    </>
  );
}

export default function ShowcaseStage({ state, flavour, active, fallback, onReady }: { state: React.RefObject<ShowcaseState>; flavour: FlavourKey; active: boolean; fallback?: React.ReactNode; onReady?: () => void }) {
  return (
    <Stage active={active} height={0.4} fallback={fallback} onReady={onReady}>
      <Rig state={state} flavour={flavour} />
    </Stage>
  );
}
