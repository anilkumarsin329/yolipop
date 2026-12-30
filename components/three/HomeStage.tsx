"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { flavours } from "@/config/flavours";
import { flavourFruits } from "@/lib/brand/fruit-svgs";
import { clamp, lerp, smoothstep } from "@/lib/utils";
import { Bubbles3D } from "./Bubbles3D";
import { Can } from "./Can";
import { fruitModels } from "./Fruits";
import { StudioLights } from "./Lights";
import { Liquid } from "./Liquid";
import { Stage } from "./Stage";

/**
 * Written by the page's scroll handler, read by the render loop.
 * t: 0 hero, 1 benefits, 2 line-up, 3-5 one flavour each.
 */
export interface StageState {
  t: number;
  px: number;
  py: number;
}

interface Pose {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  s: number;
}

const TAU = Math.PI * 2;
const SPLASHES = 26;

/** Where can `k` (0 strawberry, 1 mango, 2 blueberry) sits at each scroll stage. */
function pose(k: number, stage: number, w: number, narrow: boolean): Pose {
  const side = k - 1;
  if (stage <= 0) {
    return narrow
      ? { x: side * 1.08, y: k === 1 ? -0.42 : -0.85, z: k === 1 ? 0.7 : -0.6, rx: 0.04, ry: side * -0.25, rz: side * -0.16, s: k === 1 ? 0.6 : 0.53 }
      : { x: side * 2.55, y: k === 1 ? -1.55 : -2.05, z: k === 1 ? 0.6 : -0.5, rx: 0.05, ry: side * -0.3, rz: side * -0.17, s: k === 1 ? 0.98 : 0.9 };
  }
  if (stage === 1) {
    if (narrow) return { x: side * 1.3, y: 7.2 + k * 0.4, z: -1, rx: 0.3, ry: 0.4, rz: side * 0.5, s: 0.6 };
    const right = w / 2;
    return [
      { x: right - 4.0, y: 1.05, z: 0, rx: 0.25, ry: 0.35, rz: 0.55, s: 0.74 },
      { x: right - 1.55, y: 0.5, z: -0.6, rx: -0.2, ry: -0.3, rz: -0.32, s: 0.78 },
      { x: right - 3.1, y: -2.05, z: 0.9, rx: 0.1, ry: -0.2, rz: 1.15, s: 0.72 },
    ][k];
  }
  if (stage === 2) {
    return narrow
      ? { x: side * 1.12, y: -1.05, z: k === 1 ? 0.5 : 0, rx: 0, ry: side * -0.2, rz: 0, s: 0.52 }
      : { x: side * Math.min(3, w * 0.24), y: -1.5, z: 0, rx: 0, ry: side * -0.2, rz: 0, s: 0.74 };
  }
  const d = stage - 3 - k;
  if (d === 0) return narrow ? { x: 0, y: 1.22, z: 0.4, rx: 0.03, ry: 0, rz: -0.06, s: 0.68 } : { x: 0, y: -0.12, z: 0.6, rx: 0.03, ry: 0, rz: -0.07, s: 1.08 };
  const out = w / 2 + 2.6;
  return d < 0
    ? { x: out, y: narrow ? -1.5 : -2.6, z: -1, rx: 0.2, ry: -TAU * 0.8, rz: -1, s: narrow ? 0.6 : 0.85 }
    : { x: -out, y: narrow ? 3.4 : 2.8, z: -1, rx: -0.2, ry: TAU * 0.8, rz: 0.9, s: narrow ? 0.6 : 0.85 };
}

/** Fruits whose good side faces up need tipping toward the camera. */
const faceUp = new Set(["hibiscus", "passion"]);

const fruitSpots = [
  { x: -2.75, y: 1.75, z: -0.6, s: 0.62, r: [0.3, 0.4, 0.3] },
  { x: 2.7, y: -1.5, z: 0.9, s: 0.74, r: [0.75, -0.3, -0.2] },
  { x: 2.45, y: 2.1, z: -1.4, s: 0.5, r: [0.2, 1.4, -0.5] },
  { x: -2.5, y: -1.75, z: 0.7, s: 0.56, r: [0.85, 0.5, 0.3] },
] as const;

function Scene({ state, narrow }: { state: React.RefObject<StageState>; narrow: boolean }) {
  const cans = useRef<(THREE.Group | null)[]>([]);
  const fruits = useRef<(THREE.Group | null)[]>([]);
  const drops = useRef<THREE.InstancedMesh>(null);
  const { width: w, height: h } = useThree((s) => s.viewport);
  const live = useRef({ t: state.current.t, intro: state.current.t > 0.4 ? 1 : 0, px: 0, py: 0, level: -10, fade: 1 });
  const matrix = useMemo(() => new THREE.Matrix4(), []);

  const base = narrow ? -h * 0.165 : -h * 0.255;

  useFrame(({ clock, camera }, dt) => {
    const L = live.current;
    const step = Math.min(dt, 0.05);
    const time = clock.elapsedTime;
    L.t = THREE.MathUtils.damp(L.t, state.current.t, 13, step);
    L.px = THREE.MathUtils.damp(L.px, state.current.px, 4, step);
    L.py = THREE.MathUtils.damp(L.py, state.current.py, 4, step);
    L.intro = Math.min(1, L.intro + step / 1.7);
    const intro = 1 - (1 - L.intro) ** 4;
    const t = L.t;

    const flood = smoothstep(0.12, 0.72, t);
    L.level = lerp(lerp(-h * 0.75, base, intro), h * 0.5 + 1.1, flood);
    L.fade = 1 - smoothstep(0.78, 0.98, t);

    const from = clamp(Math.floor(t), 0, 4);
    const e = smoothstep(0.18, 0.82, t - from);
    cans.current.forEach((can, k) => {
      if (!can) return;
      const a = pose(k, from, w, narrow);
      const b = pose(k, from + 1, w, narrow);
      const bob = Math.sin(time * 1.1 + k * 1.9);
      const sway = Math.sin(time * 0.55 + k * 1.3);
      const enter = 1 - (1 - clamp(L.intro * 1.35 - k * 0.12)) ** 4;
      const mid = Math.sin(e * Math.PI);
      can.position.set(
        lerp(a.x, b.x, e) + L.px * 0.14 * (1 + k * 0.2),
        lerp(a.y, b.y, e) + bob * 0.09 - (1 - enter) * 7,
        lerp(a.z, b.z, e) + mid * (from === 0 ? 0.9 : 0),
      );
      can.rotation.set(
        lerp(a.rx, b.rx, e) + L.py * 0.1,
        // A full turn between the opening scenes, then the poses carry the spin.
        lerp(a.ry, b.ry, e) + sway * 0.24 + L.px * 0.35 + (from < 2 ? e * TAU : 0) - (1 - enter) * TAU,
        lerp(a.rz, b.rz, e) + bob * 0.025,
      );
      can.scale.setScalar(lerp(a.s, b.s, e));
      can.visible = Math.abs(can.position.x) < w / 2 + 2.4 && Math.abs(can.position.y) < h;
    });

    fruits.current.forEach((fruit, i) => {
      if (!fruit) return;
      const k = Math.floor(i / 4);
      const spot = fruitSpots[i % 4];
      const near = 1 - smoothstep(0.12, 0.55, Math.abs(t - 3 - k));
      fruit.visible = near > 0.01;
      if (!fruit.visible) return;
      const spread = narrow ? 0.5 : Math.min(1, w / 11);
      const dir = Math.sign(t - 3 - k) * (1 - near);
      fruit.position.set(spot.x * spread * (1.7 - near * 0.7) + L.px * 0.3, spot.y * (narrow ? 0.72 : 1) + (narrow ? 1.1 : 0) + dir * 4 + Math.sin(time * 0.9 + i * 2) * 0.16, spot.z);
      const tip = faceUp.has(flavourFruits[flavours[k].key][i % 2]) ? 0.45 : 0;
      fruit.rotation.set(spot.r[0] + tip + Math.sin(time * 0.4 + i) * 0.25, spot.r[1] + time * 0.16 + dir * 2, spot.r[2] + Math.cos(time * 0.5 + i) * 0.15);
      fruit.scale.setScalar(spot.s * near * (narrow ? 0.62 : 1));
    });

    if (drops.current) {
      const on = L.fade * intro * (1 - smoothstep(0.55, 0.75, t));
      drops.current.visible = on > 0.02;
      for (let i = 0; i < SPLASHES; i++) {
        const period = 1.5 + (i % 7) * 0.22;
        const u = ((time + i * 0.63) % period) / period;
        const source = pose(i % 3, 0, w, narrow);
        const angle = i * 2.4;
        const reach = (0.5 + ((i * 13) % 10) / 10) * source.s;
        const y = L.level + (4.6 * u - 4.9 * u * u) * (0.7 + (i % 5) * 0.2) * (1 + flood);
        const r = (0.035 + ((i * 7) % 10) * 0.0085) * Math.sin(u * Math.PI) ** 0.5 * on;
        matrix.makeScale(r, r * (1.25 - 0.4 * Math.abs(u - 0.5)), r);
        matrix.setPosition(source.x + Math.cos(angle) * (0.85 * source.s + reach * u), y, source.z + Math.abs(Math.sin(angle)) * (0.9 + reach * u * 0.6));
        drops.current.setMatrixAt(i, matrix);
      }
      drops.current.instanceMatrix.needsUpdate = true;
    }

    camera.position.set(L.px * 0.5, 0.55 - L.py * 0.25, 16 - Math.sin(clamp(t) * Math.PI) * 1.6);
    camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <StudioLights />
      {flavours.map((f, k) => (
        <group key={f.key} ref={(n) => void (cans.current[k] = n)} position-y={-20}>
          <Can flavour={f.key} detail={narrow ? 1280 : 2048} wet={!narrow} />
        </group>
      ))}
      {flavours.flatMap((f, k) =>
        fruitSpots.map((_, i) => {
          if (narrow && i > 1) return null;
          const Model = fruitModels[flavourFruits[f.key][i % 2]];
          return (
            <group key={`${f.key}${i}`} ref={(n) => void (fruits.current[k * 4 + i] = n)} visible={false}>
              <Model />
            </group>
          );
        }),
      )}
      <Liquid color="#7025CB" light="#8A3FE6" level={() => live.current.level} fade={() => live.current.fade} />
      <instancedMesh ref={drops} args={[undefined, undefined, SPLASHES]} frustumCulled={false} renderOrder={4}>
        <sphereGeometry args={[1, 14, 10]} />
        <meshPhysicalMaterial color="#8A3BE8" roughness={0.08} clearcoat={1} clearcoatRoughness={0.04} />
      </instancedMesh>
      <Bubbles3D count={narrow ? 24 : 60} opacity={() => smoothstep(0.5, 0.85, live.current.t)} />
    </>
  );
}

export default function HomeStage({ state, active, narrow, onReady }: { state: React.RefObject<StageState>; active: boolean; narrow: boolean; onReady: () => void }) {
  return (
    <Stage active={active} height={0.55} onReady={onReady}>
      <Scene state={state} narrow={narrow} />
    </Stage>
  );
}
