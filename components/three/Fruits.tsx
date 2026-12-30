"use client";

import { use, useMemo } from "react";
import * as THREE from "three";
import type { FruitName } from "@/lib/brand/fruit-svgs";
import { getFruitTexture } from "./textures";

function deform(geo: THREE.BufferGeometry, fn: (p: THREE.Vector3) => void, color?: (p: THREE.Vector3, c: THREE.Color) => void) {
  const pos = geo.attributes.position;
  const p = new THREE.Vector3();
  const c = new THREE.Color();
  const colors = color ? new Float32Array(pos.count * 3) : null;
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i);
    if (colors) {
      color!(p, c);
      c.toArray(colors, i * 3);
    }
    fn(p);
    pos.setXYZ(i, p.x, p.y, p.z);
  }
  if (colors) geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

const strawberryShape = (p: THREE.Vector3) => {
  const s = 0.8 + 0.26 * p.y - 0.14 * p.y * p.y;
  p.x *= s;
  p.z *= s;
  p.y *= 1.02;
};

const once = <T,>(fn: () => T) => {
  let value: T | undefined;
  return () => (value ??= fn());
};

const strawberryParts = once(() => {
  const body = deform(new THREE.SphereGeometry(1, 40, 32), strawberryShape, (p, c) =>
    c.set("#E3163F").lerp(new THREE.Color("#FF7A7A"), Math.max(0, p.y - 0.55) * 1.4),
  );
  const seeds: THREE.Matrix4[] = [];
  const up = new THREE.Vector3(0, 0, 1);
  const n = 74;
  for (let i = 0; i < n; i++) {
    const y = 0.72 - (i / n) * 1.6;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const a = i * 2.39996;
    const normal = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
    const at = normal.clone();
    strawberryShape(at);
    seeds.push(new THREE.Matrix4().compose(at, new THREE.Quaternion().setFromUnitVectors(up, normal), new THREE.Vector3(0.024, 0.04, 0.016)));
  }
  return { body, seeds, seed: new THREE.SphereGeometry(1, 8, 6), leaf: leafGeometry(0.62, 0.2, 0.22) };
});

function leafGeometry(length: number, width: number, bend: number) {
  const g = new THREE.PlaneGeometry(1, 1, 8, 12);
  deform(g, (p) => {
    const t = p.y + 0.5;
    const w = Math.sin(Math.PI * Math.min(1, t * 0.94 + 0.05)) ** 0.8;
    const x = p.x * 2 * width * w;
    p.set(x, bend * Math.sin(t * Math.PI) + Math.abs(p.x) * 0.12 * w, t * length);
  });
  return g;
}

const petal = once(() => {
  const deep = new THREE.Color("#B0105F");
  const edge = new THREE.Color("#FF7DBB");
  return deform(
    new THREE.PlaneGeometry(1, 1, 22, 22),
    (p) => {
      const t = p.y + 0.5;
      const w = 0.1 + 0.62 * Math.sin(Math.min(1, t * 1.02) * Math.PI * 0.62);
      const u = p.x * 2;
      const round = 1 - 0.2 * u * u * t;
      p.set(u * w, 0.18 + 0.42 * Math.sin(t * 1.5) - 0.3 * t * t + Math.sin(u * 9) * 0.05 * t * t - u * u * 0.08, t * 1.15 * round);
    },
    (p, c) => c.copy(deep).lerp(edge, Math.min(1, (p.y + 0.5) * 1.5)),
  );
});

const mangoBody = once(() => {
  const [gold, blush, green] = ["#FFB21C", "#F4522F", "#8FBF3A"].map((c) => new THREE.Color(c));
  return deform(
    new THREE.SphereGeometry(1, 40, 32),
    (p) => {
      const bend = 0.16 * p.y * p.y;
      p.set(p.x * (0.8 - 0.08 * p.y) + bend, p.y * 1.12, p.z * 0.72);
    },
    (p, c) =>
      c
        .copy(gold)
        .lerp(blush, THREE.MathUtils.smoothstep(p.x * 0.7 + p.y * 0.5 + Math.sin(p.z * 3) * 0.12, -0.05, 0.85) * 0.85)
        .lerp(green, THREE.MathUtils.smoothstep(-p.y + p.x * 0.3, 0.7, 1.2) * 0.5),
  );
});

const greens = { color: "#4DAE35", roughness: 0.55, side: THREE.DoubleSide } as const;

export function Strawberry() {
  const { body, seeds, seed, leaf } = strawberryParts();
  return (
    <group dispose={null}>
      <mesh geometry={body} castShadow receiveShadow>
        <meshPhysicalMaterial vertexColors roughness={0.32} clearcoat={0.8} clearcoatRoughness={0.2} />
      </mesh>
      <instancedMesh args={[seed, undefined, seeds.length]} ref={(m) => m && seeds.forEach((s, i) => m.setMatrixAt(i, s))}>
        <meshStandardMaterial color="#FFD978" roughness={0.5} />
      </instancedMesh>
      <group position={[0, 0.84, 0]}>
        {Array.from({ length: 8 }, (_, i) => (
          <mesh key={i} geometry={leaf} rotation={[0.12, (i / 8) * Math.PI * 2, 0]} castShadow>
            <meshStandardMaterial {...greens} />
          </mesh>
        ))}
        <mesh position={[0, 0.14, 0]} rotation-z={0.2}>
          <cylinderGeometry args={[0.035, 0.05, 0.34, 10]} />
          <meshStandardMaterial {...greens} />
        </mesh>
      </group>
    </group>
  );
}

export function Hibiscus() {
  const geo = petal();
  const pollen = useMemo(
    () => Array.from({ length: 20 }, (_, i) => [Math.cos(i * 2.4) * 0.09, 0.75 + (i / 20) * 0.42, Math.sin(i * 2.4) * 0.09] as const),
    [],
  );
  return (
    <group dispose={null}>
      {Array.from({ length: 5 }, (_, i) => (
        <group key={i} rotation-y={(i / 5) * Math.PI * 2}>
          <mesh geometry={geo} rotation-z={0.12} castShadow receiveShadow>
            <meshPhysicalMaterial vertexColors side={THREE.DoubleSide} roughness={0.55} sheen={1} sheenColor="#ffd0e6" sheenRoughness={0.4} />
          </mesh>
        </group>
      ))}
      <group rotation-x={0.15}>
        <mesh position={[0, 0.6, 0]}>
          <cylinderGeometry args={[0.03, 0.055, 1.1, 10]} />
          <meshStandardMaterial color="#FFB3D1" roughness={0.5} />
        </mesh>
        {pollen.map((p, i) => (
          <mesh key={i} position={p}>
            <sphereGeometry args={[0.042, 8, 8]} />
            <meshStandardMaterial color="#FFC533" roughness={0.6} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function Mango() {
  const leaf = useMemo(() => leafGeometry(1, 0.2, 0.16), []);
  return (
    <group dispose={null}>
      <mesh geometry={mangoBody()} castShadow receiveShadow>
        <meshPhysicalMaterial vertexColors roughness={0.38} clearcoat={0.5} clearcoatRoughness={0.3} />
      </mesh>
      <mesh position={[0.17, 1.2, 0]} rotation-z={-0.2}>
        <cylinderGeometry args={[0.035, 0.05, 0.28, 10]} />
        <meshStandardMaterial color="#6E4A22" roughness={0.8} />
      </mesh>
      <mesh geometry={leaf} position={[0.18, 1.22, 0]} rotation={[-0.25, 1.1, 0]} castShadow>
        <meshStandardMaterial {...greens} />
      </mesh>
    </group>
  );
}

export function PassionFruit() {
  const map = use(getFruitTexture("passion"));
  return (
    <group rotation-x={0.35}>
      <mesh rotation-x={Math.PI} castShadow receiveShadow>
        <sphereGeometry args={[0.8, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial color="#5A1E78" roughness={0.5} clearcoat={0.35} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.004} receiveShadow>
          <circleGeometry args={[0.85, 48]} />
          <meshPhysicalMaterial map={map} roughness={0.22} clearcoat={1} clearcoatRoughness={0.1} transparent alphaTest={0.5} />
        </mesh>
    </group>
  );
}

export function Blueberry() {
  return (
    <group>
      <mesh castShadow receiveShadow scale={[1, 0.9, 1]}>
        <sphereGeometry args={[0.62, 36, 28]} />
        <meshPhysicalMaterial color="#2E2890" roughness={0.5} sheen={1} sheenColor="#7f86e8" sheenRoughness={0.6} clearcoat={0.25} clearcoatRoughness={0.5} />
      </mesh>
      <mesh position-y={0.535} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.15, 24]} />
        <meshStandardMaterial color="#191046" roughness={0.9} />
      </mesh>
      {Array.from({ length: 6 }, (_, i) => (
        <group key={i} rotation-y={(i / 6) * Math.PI * 2}>
          <mesh position={[0, 0.575, 0.17]} rotation-x={0.75}>
            <coneGeometry args={[0.085, 0.17, 4]} />
            <meshStandardMaterial color="#29206F" roughness={0.7} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function LimeSlice() {
  const map = use(getFruitTexture("lime"));
  return (
    <group rotation-x={Math.PI / 2}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.8, 0.8, 0.2, 56, 1, true]} />
        <meshPhysicalMaterial color="#4CAF2E" roughness={0.4} clearcoat={0.6} />
      </mesh>
      {[1, -1].map((s) => (
          <mesh key={s} rotation-x={(-s * Math.PI) / 2} position-y={s * 0.1} receiveShadow>
            <circleGeometry args={[0.85, 56]} />
            <meshPhysicalMaterial map={map} roughness={0.25} clearcoat={1} clearcoatRoughness={0.15} alphaTest={0.5} />
          </mesh>
        ))}
    </group>
  );
}

export const fruitModels = {
  strawberry: Strawberry,
  hibiscus: Hibiscus,
  mango: Mango,
  passion: PassionFruit,
  blueberry: Blueberry,
  lime: LimeSlice,
} satisfies Record<FruitName, () => React.JSX.Element>;
