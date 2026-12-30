"use client";

import { forwardRef, use } from "react";
import * as THREE from "three";
import type { FlavourKey } from "@/config/flavours";
import { getCondensationMap, getLabelTexture, type LabelSize } from "./textures";

const v = (r: number, y: number) => new THREE.Vector2(r, y);

/** Smooths a coarse profile so the shoulder catches light in one clean curve. */
const smooth = (pts: THREE.Vector2[], n: number) => new THREE.SplineCurve(pts).getPoints(n);

function buildBody() {
  const shoulder = smooth([v(1, 1.9), v(0.992, 2.0), v(0.95, 2.12), v(0.87, 2.24), v(0.82, 2.32)], 16);
  const foot = smooth([v(0.76, -2.42), v(0.86, -2.35), v(0.95, -2.23), v(0.992, -2.1), v(1, -2.0)], 14);
  const points = [...foot, v(1, -1), v(1, 0), v(1, 1), ...shoulder];
  const geo = new THREE.LatheGeometry(points, 72, -Math.PI / 2);
  // Lathe UVs follow point index; remap to height so the print isn't stretched.
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setY(i, (pos.getY(i) + 2.42) / 4.74);
  return geo;
}

function buildMetalTop() {
  return new THREE.LatheGeometry(
    [
      ...smooth([v(0.82, 2.32), v(0.8, 2.36), v(0.805, 2.4), v(0.85, 2.43), v(0.862, 2.465), v(0.845, 2.5), v(0.81, 2.5), v(0.785, 2.46)], 28),
      ...smooth([v(0.77, 2.38), v(0.745, 2.31), v(0.715, 2.3), v(0.695, 2.33), v(0.68, 2.385), v(0.655, 2.4)], 20),
      v(0.5, 2.4),
      v(0.001, 2.4),
    ],
    72,
  );
}

function buildMetalBase() {
  return new THREE.LatheGeometry(
    [v(0.001, -2.28), ...smooth([v(0.3, -2.3), v(0.55, -2.37), v(0.66, -2.46), v(0.7, -2.5), v(0.735, -2.48), v(0.76, -2.42)], 20)],
    48,
  );
}

function buildTab() {
  const s = new THREE.Shape();
  s.absellipse(0, 0, 0.17, 0.3, 0, Math.PI * 2);
  const hole = new THREE.Path();
  hole.absellipse(0, -0.12, 0.1, 0.11, 0, Math.PI * 2);
  s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.018, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.014, bevelSegments: 3, curveSegments: 28 });
  g.rotateX(-Math.PI / 2);
  return g;
}

function buildMouth() {
  const s = new THREE.Shape();
  s.absellipse(0, 0, 0.27, 0.22, 0, Math.PI * 2);
  const inner = new THREE.Path();
  inner.absellipse(0, 0, 0.25, 0.2, 0, Math.PI * 2);
  s.holes.push(inner);
  const g = new THREE.ShapeGeometry(s, 40);
  g.rotateX(-Math.PI / 2);
  return g;
}

const dropletScale = new THREE.Vector2(0.55, 0.55);

let shared: ReturnType<typeof create> | null = null;
function create() {
  const metal = new THREE.MeshPhysicalMaterial({ color: "#f3f2f6", metalness: 1, roughness: 0.2, side: THREE.DoubleSide, envMapIntensity: 1.15 });
  return {
    body: buildBody(),
    top: buildMetalTop(),
    base: buildMetalBase(),
    tab: buildTab(),
    mouth: buildMouth(),
    rivet: new THREE.CylinderGeometry(0.05, 0.06, 0.05, 24),
    metal,
    groove: new THREE.MeshStandardMaterial({ color: "#8d8a98", metalness: 1, roughness: 0.45 }),
  };
}

export interface CanProps {
  flavour: FlavourKey;
  /** Label resolution in px across the full wrap. */
  detail?: LabelSize;
  wet?: boolean;
}

/** A 330-style sleek aluminium can, five units tall, centred on its middle. */
export const Can = forwardRef<THREE.Group, CanProps & { children?: React.ReactNode }>(function Can(
  { flavour, detail = 2048, wet = true, children },
  ref,
) {
  const parts = (shared ??= create());
  const label = use(getLabelTexture(flavour, detail));
  const droplets = wet ? use(getCondensationMap()) : null;

  return (
    <group ref={ref} dispose={null}>
      <group>
          <mesh geometry={parts.body} castShadow receiveShadow>
            <meshPhysicalMaterial
              map={label}
              metalness={0.2}
              roughness={0.36}
              clearcoat={1}
              clearcoatRoughness={0.08}
              envMapIntensity={1.1}
              side={THREE.DoubleSide}
              {...(droplets ? { clearcoatNormalMap: droplets, clearcoatNormalScale: dropletScale } : {})}
            />
          </mesh>
          <mesh geometry={parts.top} material={parts.metal} castShadow />
          <mesh geometry={parts.base} material={parts.metal} />
          <mesh geometry={parts.mouth} material={parts.groove} position={[0, 2.404, 0.32]} />
          <mesh geometry={parts.tab} material={parts.metal} position={[0, 2.425, -0.12]} rotation={[0.03, Math.PI, 0]} />
          <mesh geometry={parts.rivet} material={parts.metal} position={[0, 2.43, 0.03]} />
        </group>
      {children}
    </group>
  );
});
